import { NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const { userId } = auth()
    
    console.log('Debug - Auth userId:', userId)
    
    if (!userId) {
      return NextResponse.json({
        error: 'Not authenticated',
        authenticated: false,
      })
    }

    // Get Clerk user data
    const clerkUser = await currentUser()
    console.log('Debug - Clerk user:', clerkUser?.id, clerkUser?.emailAddresses[0]?.emailAddress)
    
    // Check database user
    const dbUser = await prisma.user.findUnique({
      where: { id: userId }
    })
    console.log('Debug - DB user:', dbUser)
    
    // Get all users in database
    const allUsers = await prisma.user.findMany()
    console.log('Debug - All DB users:', allUsers.length)

    return NextResponse.json({
      authenticated: true,
      userId,
      clerkUser: clerkUser ? {
        id: clerkUser.id,
        email: clerkUser.emailAddresses[0]?.emailAddress,
        firstName: clerkUser.firstName,
        lastName: clerkUser.lastName,
      } : null,
      dbUser,
      totalDbUsers: allUsers.length,
      allDbUsers: allUsers,
    })

  } catch (error) {
    console.error('Debug error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  }
}