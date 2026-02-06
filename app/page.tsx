'use client'

/**
 * Email Summary to Slack Application
 * Agent ID: 6985d3c3eb185620c297109e
 */

import { useState } from 'react'
import { callAIAgent, type NormalizedAgentResponse } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Loader2, Mail, MessageSquare, CheckCircle, XCircle, RefreshCw } from 'lucide-react'

// TypeScript interfaces from actual agent response
interface EmailSummary {
  sender: string
  subject: string
  summary: string
}

interface EmailAgentResult {
  emails_fetched: number
  slack_channel: string
  summary_posted: boolean
  emails: EmailSummary[]
}

interface EmailAgentResponse extends NormalizedAgentResponse {
  result: EmailAgentResult
}

export default function Home() {
  const AGENT_ID = '6985d3c3eb185620c297109e'

  // Form state
  const [channelName, setChannelName] = useState('slack-test')
  const [emailCount, setEmailCount] = useState(3)

  // Agent state
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<EmailAgentResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null)

  // Connection status (simulated - agent handles OAuth automatically)
  const isConnected = true

  const handleFetchAndSummarize = async () => {
    setLoading(true)
    setError(null)
    setResponse(null)

    try {
      // Build message for agent
      const message = `Fetch the ${emailCount} most recent emails from Gmail, summarize them, and post to Slack channel #${channelName}`

      const result = await callAIAgent(message, AGENT_ID)

      if (result.success && result.response.status === 'success') {
        setResponse(result.response as EmailAgentResponse)
        setLastSyncTime(new Date().toLocaleString())
        setError(null)
      } else {
        setError(result.response.message || result.error || 'Failed to fetch and summarize emails')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setResponse(null)
    setError(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-lg">
                <Mail className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Email to Slack Summary</h1>
                <p className="text-sm text-gray-600">Automatically summarize emails and post to Slack</p>
              </div>
            </div>

            {/* Connection Status */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-300'}`} />
                <Mail className="w-4 h-4 text-gray-600" />
                <span className="text-sm text-gray-600">Gmail</span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-300'}`} />
                <MessageSquare className="w-4 h-4 text-gray-600" />
                <span className="text-sm text-gray-600">Slack</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-12">
        {/* Action Card */}
        <div className="flex flex-col items-center justify-center mb-8">
          <Card className="w-full max-w-2xl shadow-lg border-blue-100">
            <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-t-lg">
              <CardTitle className="text-xl flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Fetch & Summarize Emails
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Channel Name Input */}
              <div className="space-y-2">
                <label htmlFor="channel" className="text-sm font-medium text-gray-700">
                  Slack Channel Name
                </label>
                <Input
                  id="channel"
                  type="text"
                  value={channelName}
                  onChange={(e) => setChannelName(e.target.value)}
                  placeholder="slack-test"
                  className="w-full"
                  disabled={loading}
                />
                <p className="text-xs text-gray-500">Enter channel name without # symbol</p>
              </div>

              {/* Email Count Selector */}
              <div className="space-y-2">
                <label htmlFor="count" className="text-sm font-medium text-gray-700">
                  Number of Emails
                </label>
                <select
                  id="count"
                  value={emailCount}
                  onChange={(e) => setEmailCount(parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={loading}
                >
                  <option value={1}>1 email</option>
                  <option value={3}>3 emails</option>
                  <option value={5}>5 emails</option>
                </select>
              </div>

              {/* Action Button */}
              <Button
                onClick={handleFetchAndSummarize}
                disabled={loading || !channelName.trim()}
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-6 text-lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Mail className="w-5 h-5 mr-2" />
                    Fetch & Summarize
                  </>
                )}
              </Button>

              {/* Loading Progress Text */}
              {loading && (
                <div className="text-center space-y-2">
                  <p className="text-sm text-gray-600">Fetching emails from Gmail...</p>
                  <p className="text-xs text-gray-500">Generating summaries and posting to Slack</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Results Section */}
        {(response || error) && (
          <div className="space-y-6">
            {/* Success Message */}
            {response && response.result.summary_posted && (
              <Card className="border-green-200 bg-green-50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-green-900">
                        Summary posted to #{response.result.slack_channel.replace('#', '')}
                      </h3>
                      <p className="text-sm text-green-700">
                        Successfully fetched and summarized {response.result.emails_fetched} email{response.result.emails_fetched !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={resetForm}
                      className="text-green-700 hover:text-green-900"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Error Message */}
            {error && (
              <Card className="border-red-200 bg-red-50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <XCircle className="w-6 h-6 text-red-600" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-red-900">Error</h3>
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={resetForm}
                      className="text-red-700 hover:text-red-900"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Email Summaries Preview */}
            {response && response.result.emails && response.result.emails.length > 0 && (
              <Card className="shadow-lg">
                <CardHeader className="bg-gray-50 border-b">
                  <CardTitle className="text-lg flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Mail className="w-5 h-5 text-blue-600" />
                      Email Summaries Preview
                    </span>
                    <span className="text-sm font-normal text-gray-500">
                      {response.result.emails_fetched} email{response.result.emails_fetched !== 1 ? 's' : ''}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {response.result.emails.map((email, index) => (
                      <div
                        key={index}
                        className="p-4 bg-white border border-gray-200 rounded-lg hover:border-blue-300 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div className="bg-blue-100 p-2 rounded-full mt-1">
                            <Mail className="w-4 h-4 text-blue-600" />
                          </div>
                          <div className="flex-1 space-y-2">
                            <div>
                              <h4 className="font-semibold text-gray-900">{email.subject}</h4>
                              <p className="text-xs text-gray-500">From: {email.sender}</p>
                            </div>
                            <p className="text-sm text-gray-700 leading-relaxed">{email.summary}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Timestamp */}
            {lastSyncTime && (
              <div className="text-center">
                <p className="text-xs text-gray-500">
                  Last sync: {lastSyncTime}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {!response && !error && !loading && (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <Mail className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready to Get Started</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Configure your channel and email count above, then click "Fetch & Summarize" to get your email summaries posted to Slack.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-5xl mx-auto px-4 py-8 mt-12 border-t border-gray-200">
        <div className="text-center text-sm text-gray-500">
          <p>Email Summary Agent - Powered by AI</p>
        </div>
      </footer>
    </div>
  )
}
