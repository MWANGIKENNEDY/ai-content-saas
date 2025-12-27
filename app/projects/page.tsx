'use client'

import { useState, useEffect } from 'react'
import { Zap, Calendar, FileText, Eye } from 'lucide-react'
import { useUser, UserButton, SignedIn, SignedOut, RedirectToSignIn } from '@clerk/nextjs'
import Link from 'next/link'

interface Project {
  id: string
  title: string
  originalContent: string
  contentType: string
  createdAt: string
  repurposedContent: Array<{
    platform: string
    title: string
    content: string
  }>
}

export default function ProjectsPage() {
  const { user, isLoaded } = useUser()
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isLoaded && user) {
      syncUserData()
      fetchProjects()
    }
  }, [isLoaded, user])

  const syncUserData = async () => {
    try {
      await fetch('/api/user/sync', {
        method: 'POST',
      })
    } catch (error) {
      console.error('Error syncing user data:', error)
    }
  }

  const fetchProjects = async () => {
    try {
      const response = await fetch('/api/projects')
      if (response.ok) {
        const data = await response.json()
        setProjects(data.projects)
      }
    } catch (error) {
      console.error('Error fetching projects:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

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
                <nav className="flex items-center space-x-6">
                  <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">
                    Dashboard
                  </Link>
                  <Link href="/projects" className="text-primary-600 font-medium">
                    Projects
                  </Link>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-600">
                      {user?.firstName || user?.emailAddresses[0]?.emailAddress}
                    </span>
                    <UserButton />
                  </div>
                </nav>
              </div>
            </div>
          </header>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Projects</h1>
              <p className="text-gray-600">View and manage your repurposed content</p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : projects.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No projects yet</h3>
                <p className="text-gray-600 mb-6">
                  Start by creating your first repurposed content
                </p>
                <Link href="/dashboard" className="btn-primary">
                  Create Content
                </Link>
              </div>
            ) : (
              <div className="grid gap-6">
                {projects.map((project) => (
                  <div key={project.id} className="card">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {project.title}
                        </h3>
                        <div className="flex items-center text-sm text-gray-500">
                          <Calendar className="h-4 w-4 mr-1" />
                          {new Date(project.createdAt).toLocaleDateString()}
                          <span className="mx-2">•</span>
                          <span className="capitalize">{project.contentType}</span>
                        </div>
                      </div>
                      <span className="bg-primary-100 text-primary-800 text-xs font-medium px-2.5 py-0.5 rounded">
                        {project.repurposedContent.length} formats
                      </span>
                    </div>
                    
                    <div className="mb-4">
                      <p className="text-gray-700 text-sm line-clamp-3">
                        {project.originalContent.substring(0, 200)}
                        {project.originalContent.length > 200 && '...'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex space-x-2">
                        {project.repurposedContent.map((content, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                          >
                            {content.platform}
                          </span>
                        ))}
                      </div>
                      <button className="flex items-center text-primary-600 hover:text-primary-700 text-sm font-medium">
                        <Eye className="h-4 w-4 mr-1" />
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </SignedIn>
    </>
  )
}