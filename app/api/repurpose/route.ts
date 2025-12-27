import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const PLATFORM_PROMPTS = {
  twitter: {
    name: 'Twitter Thread',
    prompt: `Convert this content into a Twitter thread (5-7 tweets). Each tweet should be under 280 characters. Start with a hook tweet, then break down the main points. Use emojis and hashtags appropriately. Format as numbered tweets.`
  },
  linkedin: {
    name: 'LinkedIn Post',
    prompt: `Convert this content into a professional LinkedIn post (1500-2000 characters). Include a compelling hook, main insights, and a call-to-action. Use professional tone with some personality. Include relevant hashtags.`
  },
  instagram: {
    name: 'Instagram Caption',
    prompt: `Convert this content into an Instagram caption (2200 characters max). Make it engaging and visual, include emojis, use line breaks for readability, and add relevant hashtags at the end.`
  },
  blog: {
    name: 'Blog Summary',
    prompt: `Create a compelling blog post summary/excerpt (150-200 words) that captures the main points and entices readers to read more. Include a catchy title.`
  },
  email: {
    name: 'Email Newsletter',
    prompt: `Convert this content into an email newsletter format. Include a subject line, brief intro, main content broken into digestible sections, and a clear call-to-action.`
  }
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const { userId } = auth()
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { content, contentType } = await request.json()

    if (!content || !content.trim()) {
      return NextResponse.json(
        { error: 'Content is required' },
        { status: 400 }
      )
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      )
    }

    // Create or get user in database
    let user = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      // Fallback: create user if webhook didn't create them
      try {
        user = await prisma.user.create({
          data: {
            id: userId,
            email: '', // Will be updated by webhook or next API call
            name: 'User', // Will be updated by webhook
          }
        })
        console.log(`Fallback user creation for: ${userId}`)
      } catch (error) {
        // User might have been created by webhook between our check and creation
        user = await prisma.user.findUnique({
          where: { id: userId }
        })
        if (!user) {
          throw error
        }
      }
    }

    const repurposedContent = []

    // Generate content for each platform
    for (const [platformId, platformConfig] of Object.entries(PLATFORM_PROMPTS)) {
      try {
        const completion = await openai.chat.completions.create({
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content: `You are an expert content repurposing specialist. Your job is to adapt content for different social media platforms while maintaining the core message and value. Always follow the specific formatting requirements for each platform.`
            },
            {
              role: "user",
              content: `${platformConfig.prompt}\n\nOriginal content:\n${content}`
            }
          ],
          max_tokens: 1000,
          temperature: 0.7,
        })

        const generatedContent = completion.choices[0]?.message?.content

        if (generatedContent) {
          // Extract title if it's a blog summary
          let title = ''
          let finalContent = generatedContent

          if (platformId === 'blog') {
            const lines = generatedContent.split('\n')
            const titleLine = lines.find(line => 
              line.toLowerCase().includes('title:') || 
              line.toLowerCase().includes('subject:') ||
              (line.length < 100 && lines.indexOf(line) < 3)
            )
            
            if (titleLine) {
              title = titleLine.replace(/^(title:|subject:)/i, '').trim()
              finalContent = lines.filter(line => line !== titleLine).join('\n').trim()
            }
          }

          if (platformId === 'email') {
            const lines = generatedContent.split('\n')
            const subjectLine = lines.find(line => 
              line.toLowerCase().includes('subject:') || 
              line.toLowerCase().includes('subject line:')
            )
            
            if (subjectLine) {
              title = subjectLine.replace(/^(subject:|subject line:)/i, '').trim()
              finalContent = lines.filter(line => line !== subjectLine).join('\n').trim()
            }
          }

          repurposedContent.push({
            platform: platformId,
            title: title || '',
            content: finalContent
          })
        }
      } catch (error) {
        console.error(`Error generating content for ${platformId}:`, error)
        // Continue with other platforms even if one fails
      }
    }

    if (repurposedContent.length === 0) {
      return NextResponse.json(
        { error: 'Failed to generate repurposed content' },
        { status: 500 }
      )
    }

    // Save project to database
    const project = await prisma.project.create({
      data: {
        title: `Content from ${new Date().toLocaleDateString()}`,
        originalContent: content,
        contentType: contentType || 'text',
        userId: userId,
        repurposedContent: {
          create: repurposedContent.map(item => ({
            platform: item.platform,
            title: item.title,
            content: item.content
          }))
        }
      },
      include: {
        repurposedContent: true
      }
    })

    return NextResponse.json({
      success: true,
      repurposedContent,
      projectId: project.id
    })

  } catch (error) {
    console.error('Error in repurpose API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}