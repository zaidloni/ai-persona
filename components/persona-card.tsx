"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface PersonaCardProps {
  persona: {
    id: string
    name: string
    title: string
    avatar: string
    specialties: string[]
  }
  isActive: boolean
  onClick: () => void
}

export function PersonaCard({ persona, isActive, onClick }: PersonaCardProps) {
  return (
    <Card
      className={`cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-[1.02] transform ${
        isActive
          ? "ring-2 ring-blue-500 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/50 dark:to-purple-950/50 shadow-md"
          : "hover:bg-gradient-to-br hover:from-slate-50 hover:to-blue-50 dark:hover:from-slate-800 dark:hover:to-slate-700"
      }`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div
            className={`relative ${isActive ? "p-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" : ""}`}
          >
            <Avatar className={`h-12 w-12 ${isActive ? "ring-2 ring-white dark:ring-slate-900" : ""}`}>
              <AvatarImage src={persona.avatar || "/placeholder.svg"} alt={persona.name} />
              <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                {persona.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className={`font-semibold text-sm truncate ${isActive ? "text-blue-700 dark:text-blue-300" : ""}`}>
              {persona.name}
            </h3>
            <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{persona.title}</p>
            <div className="flex flex-wrap gap-1">
              {persona.specialties.slice(0, 2).map((specialty) => (
                <Badge
                  key={specialty}
                  variant={isActive ? "default" : "secondary"}
                  className={`text-xs px-2 py-0 transition-colors ${
                    isActive ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white" : ""
                  }`}
                >
                  {specialty}
                </Badge>
              ))}
              {persona.specialties.length > 2 && (
                <Badge variant="outline" className="text-xs px-2 py-0">
                  +{persona.specialties.length - 2}
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
