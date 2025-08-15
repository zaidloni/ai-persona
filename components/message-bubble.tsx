'use client'

import React, { useState, useEffect } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Play, Pause, Copy, Check, Languages } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/tooltip'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface MessageBubbleProps {
  message: {
    id: string
    text: string
    sender: 'user' | 'persona'
    timestamp: Date
  }
  persona?: {
    name: string
    avatar: string
  }
}

export function MessageBubble({ message, persona }: MessageBubbleProps) {
  const isUser = message.sender === 'user'
  const [isPlaying, setIsPlaying] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(
    typeof window !== 'undefined' && 'speechSynthesis' in window
  )
  const [speechLanguage, setSpeechLanguage] = useState<'en-US' | 'hi-IN'>(
    'en-US'
  )

  useEffect(() => {
    const savedLanguage = localStorage.getItem('speechLanguage') as
      | 'en-US'
      | 'hi-IN'
    if (savedLanguage) {
      setSpeechLanguage(savedLanguage)
    }
  }, [])

  const handlePlayText = () => {
    if (!speechSupported || !window.speechSynthesis) return

    if (isPlaying) {
      window.speechSynthesis.cancel()
      setIsPlaying(false)
      return
    }

    const utterance = new SpeechSynthesisUtterance(message.text)
    utterance.rate = 0.9
    utterance.pitch = 1
    utterance.volume = 1
    utterance.lang = speechLanguage

    // Try to find a voice for the selected language
    const voices = window.speechSynthesis.getVoices()
    const preferredVoice = voices.find((voice) =>
      voice.lang.startsWith(speechLanguage.split('-')[0])
    )
    if (preferredVoice) {
      utterance.voice = preferredVoice
    }

    utterance.onstart = () => setIsPlaying(true)
    utterance.onend = () => setIsPlaying(false)
    utterance.onerror = () => setIsPlaying(false)

    window.speechSynthesis.speak(utterance)
  }

  const toggleLanguage = () => {
    const newLanguage = speechLanguage === 'en-US' ? 'hi-IN' : 'en-US'
    setSpeechLanguage(newLanguage)
    localStorage.setItem('speechLanguage', newLanguage)
  }

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(message.text)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy text:', err)
    }
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div
      className={`flex gap-3 ${
        isUser ? 'flex-row-reverse' : 'flex-row'
      } mb-4 animate-fade-in group`}>
      <Avatar className="h-8 w-8 flex-shrink-0">
        {isUser ? (
          <>
            <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs font-medium">
              You
            </AvatarFallback>
          </>
        ) : (
          <>
            <AvatarImage
              src={persona?.avatar || '/placeholder.svg'}
              alt={persona?.name}
            />
            <AvatarFallback className="text-xs bg-gradient-to-r from-green-500 to-teal-500 text-white">
              {persona?.name
                .split(' ')
                .map((n) => n[0])
                .join('') || 'AI'}
            </AvatarFallback>
          </>
        )}
      </Avatar>

      <div
        className={`flex flex-col ${
          isUser ? 'items-end' : 'items-start'
        } max-w-[80%]`}>
        <div className="flex items-center gap-2 mb-1">
          <div className="text-xs text-muted-foreground">
            {isUser ? 'You' : persona?.name || 'AI'}
          </div>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-xs text-muted-foreground/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                {formatTime(message.timestamp)}
              </div>
            </TooltipTrigger>
            <TooltipContent>
              {message.timestamp.toLocaleString()}
            </TooltipContent>
          </Tooltip>
        </div>

        <div
          className={`flex items-start gap-2 ${
            isUser ? 'flex-row-reverse' : 'flex-row'
          }`}>
          <div
            className={`rounded-lg px-3 py-2 text-sm shadow-sm backdrop-blur-sm transition-all duration-200 hover:shadow-md ${
              isUser
                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white'
                : 'bg-white/80 dark:bg-slate-800/80 text-foreground border border-border/50'
            }`}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                // Fix paragraph rendering - check for React elements properly
                p({ children }) {
                  const hasBlockElements = React.Children.toArray(
                    children
                  ).some(
                    (child) =>
                      React.isValidElement(child) &&
                      [
                        'table',
                        'pre',
                        'blockquote',
                        'ul',
                        'ol',
                        'h1',
                        'h2',
                        'h3',
                        'h4',
                        'h5',
                        'h6',
                      ].includes(child.type as any)
                  )
                  return hasBlockElements ? (
                    <div>{children}</div>
                  ) : (
                    <p>{children}</p>
                  )
                },

                // Table components
                table: ({ children }) => (
                  <div style={{ overflowX: 'auto', margin: '16px 0' }}>
                    <table
                      style={{
                        borderCollapse: 'collapse',
                        width: '100%',
                        border: '1px solid #ccc',
                      }}>
                      {children}
                    </table>
                  </div>
                ),

                thead: ({ children }) => (
                  <thead style={{ backgroundColor: '#f6f6f6' }}>
                    {children}
                  </thead>
                ),

                tbody: ({ children }) => <tbody>{children}</tbody>,

                tr: ({ children }) => <tr>{children}</tr>,

                th: ({ children, style, ...props }) => (
                  <th
                    style={{
                      border: '1px solid #ccc',
                      padding: '8px 12px',
                      textAlign: 'left',
                      backgroundColor: '#f6f6f6',
                      fontWeight: 'bold',
                      ...style,
                    }}
                    {...props}>
                    {children}
                  </th>
                ),

                td: ({ children, style, ...props }) => (
                  <td
                    style={{
                      border: '1px solid #ccc',
                      padding: '8px 12px',
                      verticalAlign: 'top',
                      ...style,
                    }}
                    {...props}>
                    {children}
                  </td>
                ),

                // Code components
                code({ inline, className, children, ...props }) {
                  if (inline) {
                    return (
                      <code
                        style={{
                          background: '#f4f4f4',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          fontSize: '90%',
                          fontFamily: 'monospace',
                          border: '1px solid #e1e1e1',
                        }}
                        {...props}>
                        {children}
                      </code>
                    )
                  }

                  // Block code
                  return (
                    <pre
                      style={{
                        background: '#f4f4f4',
                        padding: '16px',
                        borderRadius: '8px',
                        overflowX: 'auto',
                        border: '1px solid #e1e1e1',
                        margin: '16px 0',
                      }}>
                      <code
                        className={className}
                        style={{
                          fontFamily: 'monospace',
                          fontSize: '14px',
                          lineHeight: '1.4',
                        }}
                        {...props}>
                        {children}
                      </code>
                    </pre>
                  )
                },

                // Additional common elements for better formatting
                h1: ({ children }) => (
                  <h1 style={{ marginTop: '24px', marginBottom: '16px' }}>
                    {children}
                  </h1>
                ),

                h2: ({ children }) => (
                  <h2 style={{ marginTop: '20px', marginBottom: '12px' }}>
                    {children}
                  </h2>
                ),

                h3: ({ children }) => (
                  <h3 style={{ marginTop: '16px', marginBottom: '8px' }}>
                    {children}
                  </h3>
                ),

                ul: ({ children }) => (
                  <ul style={{ marginBottom: '16px', paddingLeft: '20px' }}>
                    {children}
                  </ul>
                ),

                ol: ({ children }) => (
                  <ol style={{ marginBottom: '16px', paddingLeft: '20px' }}>
                    {children}
                  </ol>
                ),

                li: ({ children }) => (
                  <li style={{ marginBottom: '4px' }}>{children}</li>
                ),

                blockquote: ({ children }) => (
                  <blockquote
                    style={{
                      borderLeft: '4px solid #ccc',
                      paddingLeft: '16px',
                      margin: '16px 0',
                      fontStyle: 'italic',
                      color: '#666',
                    }}>
                    {children}
                  </blockquote>
                ),
              }}>
              {message.text}
            </ReactMarkdown>
          </div>

          {/* Message Actions */}
          <div
            className={`flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200 ${
              isUser ? 'flex-row-reverse' : 'flex-row'
            }`}>
            {/* Copy Button */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={handleCopyText}
                  size="sm"
                  variant="ghost"
                  className="h-6 w-6 p-0 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200">
                  {isCopied ? (
                    <Check className="h-3 w-3 text-green-500" />
                  ) : (
                    <Copy className="h-3 w-3 text-muted-foreground" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {isCopied ? 'Copied!' : 'Copy message'}
              </TooltipContent>
            </Tooltip>

            {!isUser && speechSupported && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={toggleLanguage}
                    size="sm"
                    variant="ghost"
                    className={`h-6 w-6 p-0 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 ${
                      speechLanguage === 'hi-IN'
                        ? 'text-orange-500'
                        : 'text-blue-500'
                    }`}>
                    <Languages className="h-3 w-3" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {speechLanguage === 'en-US'
                    ? 'Switch to Hindi (हिंदी)'
                    : 'Switch to English'}
                </TooltipContent>
              </Tooltip>
            )}

            {/* Text-to-Speech Button (only for AI messages) */}
            {!isUser && speechSupported && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={handlePlayText}
                    size="sm"
                    variant="ghost"
                    className={`h-6 w-6 p-0 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 ${
                      isPlaying ? 'text-blue-500' : 'text-muted-foreground'
                    }`}>
                    {isPlaying ? (
                      <Pause className="h-3 w-3" />
                    ) : (
                      <Play className="h-3 w-3" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {isPlaying
                    ? 'Stop speaking'
                    : `Listen in ${
                        speechLanguage === 'en-US' ? 'English' : 'Hindi'
                      }`}
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
