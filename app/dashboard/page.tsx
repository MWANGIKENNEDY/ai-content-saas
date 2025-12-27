'use client'

import { useState, useEffect } from 'react'
import { Upload, FileText, Video, Mic, Zap, Download } from 'lucide-react'
import toast from 'react-hot-toast'
import { useUser, UserButton, SignedIn, SignedOut, RedirectToSignIn } from '@clerk/nextjs'
import Link from 'next/link'

interface RepurposedContent {
  platform: string
  title: string
  content: string
}

export default function Dashboard() {
  const { user, isLoaded } = useUser()
  const [content, setContent] = useState('')
  const [contentType, setContentType] = useState<'text' | 'video' | 'audio'>('text')
  const [isProcessing, setIsProcessing] = useState(false)
  const [repurposedContent, setRepurposedContent] = useState<RepurposedContent[]>([])

  // Show loading while Clerk is initializing
  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  // Sync user data when component mounts
  useEffect(() => {
    if (user) {
      syncUserData()
    }
  }, [user])

  const syncUserData = async () => {
    try {
      const response = await fetch('/api/user/sync', {
        method: 'POST',
      })
      const result = await response.json()
      if (result.success) {
        console.log('✅ User synced successfully')
      }
    } catch (error) {
      console.error('Error syncing user data:', error)
    }
  }

  const handleRepurpose = async () => {
    if (!content.trim()) {
      toast.error('Please enter some content to repurpose')
      return
    }

    setIsProcessing(true)
    try {
      const response = await fetch('/api/repurpose', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content,
          contentType,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to repurpose content')
      }

      const data = await response.json()
      setRepurposedContent(data.repurposedContent)
      toast.success('Content repurposed successfully!')
    } catch (error) {
      toast.error('Failed to repurpose content. Please try again.')
      console.error('Error:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const platforms = [
    { id: 'twitter', name: 'Twitter Thread', icon: '🐦' },
    { id: 'linkedin', name: 'LinkedIn Post', icon: '💼' },
    { id: 'instagram', name: 'Instagram Caption', icon: '📸' },
    { id: 'blog', name: 'Blog Summary', icon: '📝' },
    { id: 'email', name: 'Email Newsletter', icon: '📧' },
  ]

  return (
    <>
      <SignedOut>
        <RedirectToSignIn />
      </SignedOut>
      <SignedIn>
        <div className="min-h-screen bg-gray-50">
          {/* Header */}
          <header className="bg-white shadow-sm border-b">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center py-4">
                <Link href="/" className="flex items-center">
                  <Zap className="h-8 w-8 text-primary-600" />
                  <span className="ml-2 text-xl font-bold text-gray-900">ContentAI</span>
                </Link>
                <div className="flex items-center space-x-4">
                  <Link href="/projects" className="text-gray-600 hover:text-gray-900 text-sm">
                    Projects
                  </Link>
                  <span className="text-sm text-gray-600">
                    Welcome, {user?.firstName || user?.emailAddresses[0]?.emailAddress}
                  </span>
                  <UserButton />
                </div>
              </div>
            </div>
          </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Upload Your Content
              </h2>
              
              {/* Content Type Selector */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Content Type
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => setContentType('text')}
                    className={`flex items-center justify-center p-3 rounded-lg border-2 transition-colors ${
                      contentType === 'text'
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <FileText className="h-5 w-5 mr-2" />
                    Text
                  </button>
                  <button
                    onClick={() => setContentType('video')}
                    className={`flex items-center justify-center p-3 rounded-lg border-2 transition-colors ${
                      contentType === 'video'
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Video className="h-5 w-5 mr-2" />
                    Video
                  </button>
                  <button
                    onClick={() => setContentType('audio')}
                    className={`flex items-center justify-center p-3 rounded-lg border-2 transition-colors ${
                      contentType === 'audio'
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Mic className="h-5 w-5 mr-2" />
                    Audio
                  </button>
                </div>
              </div>

              {/* Content Input */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {contentType === 'text' ? 'Paste your content' : 'Upload file or paste transcript'}
                </label>
                {contentType === 'text' ? (
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Paste your blog post, article, or any text content here..."
                    className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                ) : (
                  <div className="space-y-4">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                      <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-2">
                        Drop your {contentType} file here or click to browse
                      </p>
                      <input
                        type="file"
                        accept={contentType === 'video' ? 'video/*' : 'audio/*'}
                        className="hidden"
                        id="file-upload"
                      />
                      <label
                        htmlFor="file-upload"
                        className="btn-primary cursor-pointer inline-block"
                      >
                        Choose File
                      </label>
                    </div>
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Or paste the transcript/summary here..."
                      className="w-full h-32 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                )}
              </div>

              <button
                onClick={handleRepurpose}
                disabled={isProcessing || !content.trim()}
                className="w-full btn-primary py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Processing...
                  </div>
                ) : (
                  <>
                    <Zap className="h-5 w-5 mr-2 inline" />
                    Repurpose Content
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Output Section */}
          <div className="space-y-6">
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Repurposed Content
              </h2>
              
              {repurposedContent.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <Zap className="h-16 w-16 mx-auto" />
                  </div>
                  <p className="text-gray-600">
                    Your repurposed content will appear here
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {repurposedContent.map((item, index) => {
                    const platform = platforms.find(p => p.id === item.platform)
                    return (
                      <div key={index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center">
                            <span className="text-lg mr-2">{platform?.icon}</span>
                            <h3 className="font-semibold text-gray-900">
                              {platform?.name}
                            </h3>
                          </div>
                          <button className="text-primary-600 hover:text-primary-700">
                            <Download className="h-4 w-4" />
                          </button>
                        </div>
                        {item.title && (
                          <h4 className="font-medium text-gray-800 mb-2">
                            {item.title}
                          </h4>
                        )}
                        <p className="text-gray-700 text-sm whitespace-pre-wrap">
                          {item.content}
                        </p>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
      </SignedIn>
    </>
  )
}