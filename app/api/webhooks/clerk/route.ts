import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { Webhook } from 'svix'
import { prisma } from '@/lib/prisma'

type WebhookEvent = {
  data: {
    id: string
    email_addresses: Array<{
      email_address: string
      id: string
      verification?: {
        status: string
      }
    }>
    first_name: string | null
    last_name: string | null
    image_url?: string
    username?: string | null
    created_at?: number
    updated_at?: number
  }
  object: 'event'
  type: 'user.created' | 'user.updated' | 'user.deleted'
}

export async function POST(req: NextRequest) {
  // Get the headers
  const headerPayload = headers()
  const svix_id = headerPayload.get('svix-id')
  const svix_timestamp = headerPayload.get('svix-timestamp')
  const svix_signature = headerPayload.get('svix-signature')

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Error occured -- no svix headers', {
      status: 400,
    })
  }

  // Get the body
  const payload = await req.json()
  const body = JSON.stringify(payload)

  // Create a new Svix instance with your secret.
  const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET || '')

  let evt: WebhookEvent

  // Verify the payload with the headers
  try {
    evt = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    }) as WebhookEvent
  } catch (err) {
    console.error('Error verifying webhook:', err)
    return new Response('Error occured', {
      status: 400,
    })
  }

  // Handle the webhook
  const { type, data } = evt

  try {
    switch (type) {
      case 'user.created':
        await handleUserCreated(data)
        break
      case 'user.updated':
        await handleUserUpdated(data)
        break
      case 'user.deleted':
        await handleUserDeleted(data)
        break
      default:
        console.log(`Unhandled webhook type: ${type}`)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error handling webhook:', error)
    return new Response('Error processing webhook', { status: 500 })
  }
}

async function handleUserCreated(data: WebhookEvent['data']) {
  try {
    // Get the primary email address (first verified one, or just first one)
    const primaryEmail = data.email_addresses.find(email => 
      email.verification?.status === 'verified'
    ) || data.email_addresses[0]
    
    const userData = {
      id: data.id,
      email: primaryEmail?.email_address || '',
      name: data.first_name && data.last_name 
        ? `${data.first_name} ${data.last_name}` 
        : data.first_name || data.username || 'User',
    }

    await prisma.user.create({
      data: userData,
    })
    
    console.log(`✅ User created in database: ${data.id} (${userData.email})`)
  } catch (error) {
    // If user already exists, that's okay
    if (error instanceof Error && error.message.includes('Unique constraint')) {
      console.log(`ℹ️ User ${data.id} already exists in database`)
    } else {
      console.error('❌ Error creating user:', error)
      throw error
    }
  }
}

async function handleUserUpdated(data: WebhookEvent['data']) {
  try {
    const primaryEmail = data.email_addresses.find(email => 
      email.verification?.status === 'verified'
    ) || data.email_addresses[0]
    
    const userData = {
      email: primaryEmail?.email_address || '',
      name: data.first_name && data.last_name 
        ? `${data.first_name} ${data.last_name}` 
        : data.first_name || data.username || 'User',
    }

    await prisma.user.update({
      where: { id: data.id },
      data: userData,
    })
    
    console.log(`✅ User updated in database: ${data.id} (${userData.email})`)
  } catch (error) {
    console.error('❌ Error updating user:', error)
    throw error
  }
}

async function handleUserDeleted(data: WebhookEvent['data']) {
  try {
    await prisma.user.delete({
      where: { id: data.id },
    })
    
    console.log(`✅ User deleted from database: ${data.id}`)
  } catch (error) {
    if (error instanceof Error && error.message.includes('Record to delete does not exist')) {
      console.log(`ℹ️ User ${data.id} was not in database`)
    } else {
      console.error('❌ Error deleting user:', error)
      throw error
    }
  }
}