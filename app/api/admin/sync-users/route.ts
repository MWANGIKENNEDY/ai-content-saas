import { NextResponse } from 'next/server'
import { clerkClient } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'

// This endpoint can be used to manually sync all Clerk users to the database
// Useful for initial setup or if webhooks were missed
export async function POST() {
  try {
    // Get all users from Clerk
    const clerkUsers = await clerkClient.users.getUserList()
    
    let syncedCount = 0
    let errorCount = 0

    for (const clerkUser of clerkUsers.data) {
      try {
        const userData = {
          id: clerkUser.id,
          email: clerkUser.emailAddresses[0]?.emailAddress || '',
          name: clerkUser.firstName && clerkUser.lastName 
            ? `${clerkUser.firstName} ${clerkUser.lastName}` 
            : clerkUser.firstName || clerkUser.username || 'User',
        }

        // Upsert user (create or update)
        await prisma.user.upsert({
          where: { id: clerkUser.id },
          update: {
            email: userData.email,
            name: userData.name,
          },
          create: userData,
        })

        syncedCount++
        console.log(`Synced user: ${clerkUser.id}`)
      } catch (error) {
        errorCount++
        console.error(`Error syncing user ${clerkUser.id}:`, error)
      }
    }

    return NextResponse.json({
      success: true,
      message: `Synced ${syncedCount} users, ${errorCount} errors`,
      syncedCount,
      errorCount,
    })

  } catch (error) {
    console.error('Error in bulk user sync:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// GET endpoint to check sync status
export async function GET() {
  try {
    const clerkUsers = await clerkClient.users.getUserList()
    const dbUsers = await prisma.user.findMany()
    
    return NextResponse.json({
      clerkUserCount: clerkUsers.totalCount,
      dbUserCount: dbUsers.length,
      syncNeeded: clerkUsers.totalCount !== dbUsers.length,
    })
  } catch (error) {
    console.error('Error checking sync status:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}