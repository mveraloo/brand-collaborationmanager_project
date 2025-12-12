// src/components/CampaignRequirements.jsx
import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'

export default function CampaignRequirements({ campaignId, campaignName }) {
  const [requirements, setRequirements] = useState([])
  const [loading, setLoading] = useState(true)
  const [videoStatus, setVideoStatus] = useState('not_started')
  const [isSavingVideo, setIsSavingVideo] = useState(false)

  useEffect(() => {
    if (campaignId) {
      loadRequirements()
      loadVideoStatus()
    }
  }, [campaignId])

  const loadRequirements = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('content_requirements')
        .select('*')
        .eq('campaign_id', campaignId)
        .order('created_at', { ascending: false })

      if (error) throw error
      setRequirements(data || [])
    } catch (error) {
      console.error('Error loading requirements:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadVideoStatus = async () => {
    try {
      // First check if there's a video requirement in content_requirements
      const { data: videoReq, error: videoError } = await supabase
        .from('content_requirements')
        .select('status')
        .eq('campaign_id', campaignId)
        .eq('content_type', 'video')
        .single()

      if (!videoError && videoReq) {
        setVideoStatus(videoReq.status)
        return
      }

      // If no video requirement exists, check campaigns table
      const { data: campaignData, error: campaignError } = await supabase
        .from('campaigns')
        .select('video_status')
        .eq('id', campaignId)
        .single()

      if (!campaignError && campaignData?.video_status) {
        setVideoStatus(campaignData.video_status)
      }
    } catch (error) {
      console.error('Error loading video status:', error)
    }
  }

  const handleUpdateStatus = async (reqId, newStatus) => {
    try {
      const { error } = await supabase
        .from('content_requirements')
        .update({ 
          status: newStatus,
          completed_date: newStatus === 'completed' ? new Date().toISOString().split('T')[0] : null
        })
        .eq('id', reqId)

      if (error) throw error
      loadRequirements()
      
      // If this is a video requirement, update the video status too
      const videoReq = requirements.find(req => req.id === reqId && req.content_type === 'video')
      if (videoReq) {
        setVideoStatus(newStatus)
      }
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }

  const handleVideoStatusChange = async (newStatus) => {
    setIsSavingVideo(true)
    try {
      // First, check if a video requirement already exists
      const { data: existingVideoReq } = await supabase
        .from('content_requirements')
        .select('id')
        .eq('campaign_id', campaignId)
        .eq('content_type', 'video')
        .single()

      let error
      
      if (existingVideoReq) {
        // Update existing video requirement
        const { error: updateError } = await supabase
          .from('content_requirements')
          .update({ 
            status: newStatus,
            completed_date: newStatus === 'completed' ? new Date().toISOString().split('T')[0] : null,
            updated_at: new Date().toISOString()
          })
          .eq('id', existingVideoReq.id)
        error = updateError
      } else {
        // Create a new video requirement
        const { data: { user } } = await supabase.auth.getUser()
        
        if (user) {
          const { error: insertError } = await supabase
            .from('content_requirements')
            .insert([{
              campaign_id: campaignId,
              user_id: user.id,
              content_type: 'video',
              platform: 'Video Platform',
              status: newStatus,
              start_date: new Date().toISOString().split('T')[0],
              completed_date: newStatus === 'completed' ? new Date().toISOString().split('T')[0] : null,
              created_at: new Date().toISOString()
            }])
          error = insertError
        }
      }

      if (error) throw error
      
      // Also update campaigns table for quick access
      await supabase
        .from('campaigns')
        .update({ 
          video_status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', campaignId)

      setVideoStatus(newStatus)
      loadRequirements() // Reload to show the new video requirement
      
    } catch (error) {
      console.error('Error updating video status:', error)
    } finally {
      setIsSavingVideo(false)
    }
  }

  // Check if there's already a video requirement
  const videoRequirement = requirements.find(req => req.content_type === 'video')

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-sm text-gray-600">Loading requirements...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h4 className="font-medium text-gray-800 mb-1">Content Requirements</h4>
        <p className="text-sm text-gray-600 mb-3">Campaign: {campaignName}</p>
      </div>
      
      {/* Video Status Select - Same as content_requirements table */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-5 rounded-lg border border-blue-200">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-semibold text-gray-800 text-lg flex items-center gap-2">
              <span className="text-purple-600">🎬</span>
              Video Status
            </h3>
          </div>
          <div className={`text-xs px-3 py-1 rounded-full font-medium ${
            videoStatus === 'completed' ? 'bg-green-100 text-green-800' :
            videoStatus === 'in_progress' ? 'bg-blue-100 text-blue-800' :
            videoStatus === 'cancelled' ? 'bg-red-100 text-red-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {videoRequirement ? 'In Requirements List' : 'Quick Status'}
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm text-gray-600">
              {videoStatus === 'completed' ? '✅ Video has been completed' :
               videoStatus === 'in_progress' ? '⏳ Video is in progress' :
               videoStatus === 'cancelled' ? '❌ Video was cancelled' :
               '📋 Video not started yet'}
            </p>
          </div>
          <select
            value={videoStatus}
            onChange={(e) => handleVideoStatusChange(e.target.value)}
            disabled={isSavingVideo}
            className={`text-sm font-medium rounded-lg px-4 py-2 focus:ring-2 focus:outline-none transition cursor-pointer border min-w-[140px] ${
              videoStatus === 'completed' ? 'bg-green-100 text-green-800 border-green-300 focus:ring-green-500' :
              videoStatus === 'in_progress' ? 'bg-blue-100 text-blue-800 border-blue-300 focus:ring-blue-500' :
              videoStatus === 'cancelled' ? 'bg-red-100 text-red-800 border-red-300 focus:ring-red-500' :
              'bg-gray-100 text-gray-800 border-gray-300 focus:ring-gray-500'
            }`}
          >
            <option value="not_started">Not Started</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        
        {isSavingVideo && (
          <p className="text-xs text-blue-600 mt-2 animate-pulse">Saving video status...</p>
        )}
        
        {videoRequirement && (
          <div className="mt-3 text-xs text-gray-500">
            <p>This video is tracked in the requirements list below as a "video" content type.</p>
          </div>
        )}
      </div>
      
      {/* Requirements list */}
      <div className="space-y-3">
        {requirements.length > 0 ? (
          requirements.map(req => (
            <div key={req.id} className="p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-medium text-gray-800">{req.content_type}</span>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                      {req.platform}
                    </span>
                    {req.content_type === 'video' && (
                      <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                        🎬 Video
                      </span>
                    )}
                  </div>
                  {req.requirements && (
                    <p className="text-sm text-gray-600 mb-3">{req.requirements}</p>
                  )}
                </div>
                <select
                  value={req.status}
                  onChange={(e) => handleUpdateStatus(req.id, e.target.value)}
                  className={`text-xs font-medium rounded-lg px-3 py-1.5 focus:ring-2 focus:outline-none transition cursor-pointer border min-w-[120px] ${
                    req.status === 'completed' ? 'bg-green-100 text-green-800 border-green-300 focus:ring-green-500' :
                    req.status === 'in_progress' ? 'bg-blue-100 text-blue-800 border-blue-300 focus:ring-blue-500' :
                    req.status === 'cancelled' ? 'bg-red-100 text-red-800 border-red-300 focus:ring-red-500' :
                    'bg-gray-100 text-gray-800 border-gray-300 focus:ring-gray-500'
                  }`}
                >
                  <option value="not_started">Not Started</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
            <div className="text-3xl mb-2">📝</div>
            <p className="text-gray-600">No content requirements</p>
            <p className="text-sm text-gray-500 mt-1">
              Requirements will appear here when added to the campaign
            </p>
          </div>
        )}
      </div>
    </div>
  )
}