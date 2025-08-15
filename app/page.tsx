'use client'

import { useState, useEffect, useRef, type KeyboardEvent } from 'react'
import { PersonaCard } from '@/components/persona-card'
import { MessageBubble } from '@/components/message-bubble'
import { ChatInput } from '@/components/chat-input'
import { ThemeToggle } from '@/components/theme-toggle'
import { PERSONAS } from '@/lib/personas'
import { Card } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  AlertCircle,
  Twitter,
  Linkedin,
  Github,
  ArrowLeft,
  MessageCircle,
  Keyboard,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from '@/components/tooltip'

interface Message {
  id: string
  text: string
  sender: 'user' | 'persona'
  timestamp: Date
}

interface RateLimitData {
  count: number
  resetTime: number
}

const DAILY_LIMIT = 10
const RATE_LIMIT_KEY = 'chatbot-rate-limit'

function getRateLimitData(): RateLimitData {
  try {
    const stored = localStorage.getItem(RATE_LIMIT_KEY)
    if (!stored) return { count: 0, resetTime: getNextResetTime() }

    const data: RateLimitData = JSON.parse(stored)

    // Reset if past reset time
    if (Date.now() > data.resetTime) {
      return { count: 0, resetTime: getNextResetTime() }
    }

    return data
  } catch {
    return { count: 0, resetTime: getNextResetTime() }
  }
}

function getNextResetTime(): number {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  tomorrow.setHours(0, 0, 0, 0)
  return tomorrow.getTime()
}

function updateRateLimitData(data: RateLimitData) {
  localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(data))
}

function formatTimeUntilReset(resetTime: number): string {
  const now = Date.now()
  const diff = resetTime - now
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

async function askAI(
  message: string,
  persona: any,
  conversationHistory: Message[]
): Promise<string> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      personaId: persona.id,
      conversationHistory: conversationHistory.slice(-10), // Keep last 10 messages for context
    }),
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  const data = await response.json()

  if (data.error) {
    throw new Error(data.error)
  }

  return data.response
}

export default function ChatbotApp() {
  const [selectedPersona, setSelectedPersona] = useState<
    (typeof PERSONAS)[0] | null
  >(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [rateLimitData, setRateLimitData] = useState<RateLimitData>({
    count: 0,
    resetTime: 0,
  })
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const getStorageKey = (personaId: string) => `chatbot-messages-${personaId}`

  useEffect(() => {
    setRateLimitData(getRateLimitData())
  }, [])

  useEffect(() => {
    if (selectedPersona) {
      const storageKey = getStorageKey(selectedPersona.id)
      const savedMessages = localStorage.getItem(storageKey)
      if (savedMessages) {
        try {
          const parsedMessages = JSON.parse(savedMessages).map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp),
          }))
          setMessages(parsedMessages)
        } catch (error) {
          console.error('Failed to load messages from localStorage:', error)
          setMessages([])
        }
      } else {
        setMessages([])
      }
      setError(null)
    }
  }, [selectedPersona])

  useEffect(() => {
    if (selectedPersona && messages.length > 0) {
      const storageKey = getStorageKey(selectedPersona.id)
      localStorage.setItem(storageKey, JSON.stringify(messages))
    }
  }, [messages, selectedPersona])

  const clearChat = () => {
    if (selectedPersona) {
      const storageKey = getStorageKey(selectedPersona.id)
      localStorage.removeItem(storageKey)
      setMessages([])
      setError(null)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    const handleKeyDown = (e: any) => {
      // Escape to go back to persona selection
      if (e.key === 'Escape' && selectedPersona) {
        setSelectedPersona(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedPersona])

  const handleSendMessage = async (messageText: string) => {
    if (!selectedPersona) return

    const currentRateLimit = getRateLimitData()
    if (currentRateLimit.count >= DAILY_LIMIT) {
      setError(
        `Daily limit of ${DAILY_LIMIT} messages reached. Resets in ${formatTimeUntilReset(
          currentRateLimit.resetTime
        )}.`
      )
      return
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      text: messageText,
      sender: 'user',
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setIsLoading(true)
    setError(null)

    try {
      const aiResponse = await askAI(messageText, selectedPersona, messages)

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: aiResponse,
        sender: 'persona',
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, aiMessage])

      const newRateLimit = {
        count: currentRateLimit.count + 1,
        resetTime: currentRateLimit.resetTime,
      }
      updateRateLimitData(newRateLimit)
      setRateLimitData(newRateLimit)
    } catch (err) {
      setError('Failed to get response from AI. Please try again.')
      console.error('AI Error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSuggestedQuestion = (question: string) => {
    handleSendMessage(question)
  }

  const isRateLimited = rateLimitData.count >= DAILY_LIMIT
  const remainingMessages = DAILY_LIMIT - rateLimitData.count

  if (!selectedPersona) {
    return (
      <TooltipProvider>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-slate-900 flex items-center justify-center p-4">
          <div className="max-w-4xl w-full">
            <div className="absolute top-4 right-4">
              <ThemeToggle />
            </div>

            <div className="text-center mb-12 animate-fade-in">
              <div className="inline-block p-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mb-6 shadow-lg">
                <span className="text-4xl">🤖</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent mb-4">
                AI Persona Chat
              </h1>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Choose your favorite tech educator and start learning with
                personalized AI conversations
              </p>
              <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-blue-50 dark:bg-blue-900/20 rounded-full text-sm text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                <MessageCircle className="h-4 w-4" />
                <span>{remainingMessages} messages remaining today</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
              {PERSONAS.map((persona, index) => (
                <div
                  key={persona.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${index * 0.1}s` }}>
                  <PersonaCard
                    persona={persona}
                    isActive={false}
                    onClick={() => setSelectedPersona(persona)}
                  />
                </div>
              ))}
            </div>

            <div
              className="text-center mt-12 animate-fade-in"
              style={{ animationDelay: '0.3s' }}>
              <p className="text-sm text-muted-foreground mb-4">
                Built with ❤️ by zaidloni
              </p>
              <div className="flex items-center justify-center gap-4">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      asChild
                      className="hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                      <a
                        href="https://x.com/lonizaid"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2">
                        <Twitter className="h-4 w-4" />
                        <span className="text-sm">Twitter</span>
                      </a>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Follow on Twitter</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      asChild
                      className="hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                      <a
                        href="https://www.linkedin.com/in/zaidloni/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2">
                        <Linkedin className="h-4 w-4" />
                        <span className="text-sm">LinkedIn</span>
                      </a>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Connect on LinkedIn</TooltipContent>
                </Tooltip>
              </div>

              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Keyboard className="h-3 w-3" />
                <span>Tip: Use keyboard shortcuts for better experience</span>
              </div>
            </div>
          </div>
        </div>
      </TooltipProvider>
    )
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-slate-900 flex flex-col">
        <div className="border-b bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm shadow-sm border-gray-200 dark:border-gray-700">
          <div className="max-w-6xl mx-auto p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedPersona(null)}
                      className="hover:bg-white/50 dark:hover:bg-gray-800/50">
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    Back to persona selection (Esc)
                  </TooltipContent>
                </Tooltip>

                <div className="flex items-center gap-3">
                  <img
                    src={selectedPersona.avatar || '/placeholder.svg'}
                    alt={selectedPersona.name}
                    className="w-10 h-10 rounded-full shadow-lg ring-2 ring-white/50 dark:ring-gray-700/50"
                  />
                  <div>
                    <h2 className="font-semibold text-lg text-foreground">
                      {selectedPersona.name}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {selectedPersona.title}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-blue-50 dark:bg-blue-900/20 rounded-full text-xs text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                  <MessageCircle className="h-3 w-3" />
                  <span>{remainingMessages} left today</span>
                </div>
                {messages.length > 0 && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearChat}
                        className="hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-colors">
                        <Trash2 className="h-4 w-4" />
                        <span className="hidden sm:inline ml-2">
                          Clear Chat
                        </span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Clear conversation history</TooltipContent>
                  </Tooltip>
                )}
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col max-w-6xl mx-auto w-full">
          <div className="flex-1 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <Card className="p-8 max-w-2xl text-center bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border border-gray-200 dark:border-gray-700 shadow-xl animate-fade-in">
                  <img
                    src={selectedPersona.avatar || '/placeholder.svg'}
                    alt={selectedPersona.name}
                    className="w-16 h-16 mx-auto rounded-full shadow-lg ring-4 ring-white/50 dark:ring-gray-700/50"
                  />
                  <h3 className="font-semibold  text-lg text-foreground">
                    Start a conversation
                  </h3>
                  <div className="mb-6">
                    <div className="flex items-center justify-center gap-2 mb-4">
                      <MessageCircle className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium text-muted-foreground">
                        Suggested Questions
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {selectedPersona.suggestedQuestions.map(
                        (question, index) => (
                          <Button
                            key={index}
                            variant="outline"
                            size="sm"
                            onClick={() => handleSuggestedQuestion(question)}
                            className="text-left justify-start h-auto p-3 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-800 hover:from-blue-100 hover:to-purple-100 dark:hover:from-blue-900/30 dark:hover:to-purple-900/30 transition-all duration-200 hover:shadow-md animate-fade-in"
                            style={{ animationDelay: `${index * 0.1}s` }}
                            disabled={isLoading || isRateLimited}>
                            <span className="text-sm text-foreground">
                              {question}
                            </span>
                          </Button>
                        )
                      )}
                    </div>
                  </div>
                </Card>
              </div>
            ) : (
              <div className="space-y-1">
                {messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    persona={selectedPersona}
                  />
                ))}
                {isLoading && (
                  <div className="flex gap-3 mb-4 animate-fade-in">
                    <img
                      src={selectedPersona.avatar || '/placeholder.svg'}
                      alt={selectedPersona.name}
                      className="h-8 w-8 rounded-full shadow-lg animate-pulse"
                    />
                    <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-lg px-3 py-2 text-sm shadow-lg border border-gray-200 dark:border-gray-700">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" />
                        <div
                          className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"
                          style={{ animationDelay: '0.1s' }}
                        />
                        <div
                          className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"
                          style={{ animationDelay: '0.2s' }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {error && (
            <div className="px-4 pb-2">
              <Alert
                variant="destructive"
                className="animate-fade-in shadow-lg border-red-200 dark:border-red-800">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            </div>
          )}

          {isRateLimited && (
            <div className="px-4 pb-2">
              <Alert className="animate-fade-in shadow-lg border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/20">
                <MessageCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                <AlertDescription className="text-orange-700 dark:text-orange-300">
                  Daily limit reached. You can send {DAILY_LIMIT} messages per
                  day. Resets in {formatTimeUntilReset(rateLimitData.resetTime)}
                  .
                </AlertDescription>
              </Alert>
            </div>
          )}

          <ChatInput
            onSendMessage={handleSendMessage}
            disabled={isLoading || isRateLimited}
            placeholder={
              isRateLimited
                ? 'Daily limit reached...'
                : `Ask ${selectedPersona.name} anything...`
            }
          />
        </div>
      </div>
    </TooltipProvider>
  )
}
