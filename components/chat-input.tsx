"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Send, Loader2, Mic, MicOff, AlertCircle } from "lucide-react"
import type { SpeechRecognition } from "web-speech-api"

interface ChatInputProps {
  onSendMessage: (message: string) => void
  disabled?: boolean
  placeholder?: string
}

export function ChatInput({ onSendMessage, disabled = false, placeholder = "Type your message..." }: ChatInputProps) {
  const [message, setMessage] = useState("")
  const [isListening, setIsListening] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(false)
  const [liveTranscript, setLiveTranscript] = useState("")
  const [permissionDenied, setPermissionDenied] = useState(false)
  const [microphoneError, setMicrophoneError] = useState("")
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  useEffect(() => {
    // Check if speech recognition is supported
    if (typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window)) {
      setSpeechSupported(true)
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()

      if (recognitionRef.current) {
        recognitionRef.current.continuous = true
        recognitionRef.current.interimResults = true
        recognitionRef.current.lang = "en-US"

        recognitionRef.current.onresult = (event) => {
          let interimTranscript = ""
          let finalTranscript = ""

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript
            if (event.results[i].isFinal) {
              finalTranscript += transcript
            } else {
              interimTranscript += transcript
            }
          }

          if (interimTranscript) {
            setLiveTranscript(message + finalTranscript + interimTranscript)
          }

          if (finalTranscript) {
            setMessage((prev) => prev + finalTranscript)
            setLiveTranscript("")
          }
        }

        recognitionRef.current.onerror = (event) => {
          console.error("Speech recognition error:", event.error)

          switch (event.error) {
            case "not-allowed":
            case "service-not-allowed":
              setPermissionDenied(true)
              setMicrophoneError("Microphone access denied. Please allow microphone permissions and try again.")
              break
            case "audio-capture":
              setMicrophoneError("No microphone found or microphone is being used by another application.")
              break
            case "network":
              setMicrophoneError("Network error occurred. Please check your internet connection.")
              break
            case "no-speech":
              // Don't show error for no speech, just continue listening
              return
            case "aborted":
              // User stopped, don't show error
              return
            default:
              setMicrophoneError(`Speech recognition error: ${event.error}`)
          }

          setIsListening(false)
          setLiveTranscript("")
        }

        recognitionRef.current.onend = () => {
          if (isListening && !permissionDenied && !microphoneError) {
            try {
              recognitionRef.current?.start()
            } catch (error) {
              console.error("Failed to restart recognition:", error)
              setIsListening(false)
              setLiveTranscript("")
            }
          }
        }
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [message, isListening, permissionDenied, microphoneError])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (message.trim() && !disabled) {
      onSendMessage(message.trim())
      setMessage("")
      setLiveTranscript("")
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const requestMicrophonePermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach((track) => track.stop()) // Stop the stream immediately
      setPermissionDenied(false)
      setMicrophoneError("")
      return true
    } catch (error) {
      console.error("Microphone permission error:", error)
      setPermissionDenied(true)
      setMicrophoneError("Microphone access is required for voice input. Please allow microphone permissions.")
      return false
    }
  }

  const toggleListening = async () => {
    if (!recognitionRef.current) return

    setMicrophoneError("")

    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
      setLiveTranscript("")
    } else {
      const hasPermission = await requestMicrophonePermission()
      if (!hasPermission) return

      try {
        recognitionRef.current.start()
        setIsListening(true)
      } catch (error) {
        console.error("Failed to start recognition:", error)
        setMicrophoneError("Failed to start voice recognition. Please try again.")
      }
    }
  }

  const displayValue = isListening && liveTranscript ? liveTranscript : message

  return (
    <div className="border-t bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
      {microphoneError && (
        <div className="px-4 py-2 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800">
          <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
            <AlertCircle className="h-4 w-4" />
            {microphoneError}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2 p-4">
        <div className="flex-1 relative">
          <textarea
            value={displayValue}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={isListening ? "Listening... (click mic to stop)" : placeholder}
            disabled={disabled}
            rows={3}
            className={`w-full resize-none rounded-md border border-border/50 bg-white/90 dark:bg-slate-800/90 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 ${
              isListening && liveTranscript ? "text-blue-600 dark:text-blue-400" : ""
            }`}
          />
          {isListening && (
            <div className="absolute right-3 top-3">
              <div className="flex space-x-1">
                <div className="w-1 h-1 bg-red-500 rounded-full animate-pulse"></div>
                <div className="w-1 h-1 bg-red-500 rounded-full animate-pulse" style={{ animationDelay: "0.2s" }}></div>
                <div className="w-1 h-1 bg-red-500 rounded-full animate-pulse" style={{ animationDelay: "0.4s" }}></div>
              </div>
            </div>
          )}
        </div>

        {speechSupported && (
          <Button
            type="button"
            onClick={toggleListening}
            disabled={disabled}
            size="icon"
            variant="outline"
            className={`transition-all duration-200 ${
              isListening
                ? "bg-red-500 hover:bg-red-600 text-white border-red-500 animate-pulse"
                : permissionDenied || microphoneError
                  ? "bg-yellow-100 hover:bg-yellow-200 text-yellow-700 border-yellow-300"
                  : "bg-white/90 dark:bg-slate-800/90 hover:bg-gray-50 dark:hover:bg-slate-700"
            }`}
            title={
              permissionDenied
                ? "Click to request microphone permission"
                : isListening
                  ? "Stop listening"
                  : "Start voice input"
            }
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </Button>
        )}

        <Button
          type="submit"
          disabled={disabled || !message.trim()}
          size="icon"
          className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50"
        >
          {disabled ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </form>
    </div>
  )
}
