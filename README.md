# AI Persona Chat 🤖

A modern, interactive chatbot application that lets you have conversations with AI personas of popular tech educators. Built with Next.js, featuring voice interactions, dark mode, and a beautiful responsive design.

## ✨ Features

### 🎭 AI Personas
- **Piyush Garg** - Full-stack developer and tech educator known for his practical approach
- **Hitesh Choudhary** - Popular programming instructor with expertise in web development

### 💬 Chat Experience
- **Real-time conversations** with AI personas that match their teaching styles
- **Suggested questions** to help you get started
- **Message persistence** - conversations are saved locally and restored on revisit
- **Rate limiting** - 10 messages per day to manage usage
- **Clear chat** functionality to start fresh

### 🎤 Voice Features
- **Speech-to-text** input with live transcription
- **Text-to-speech** output with language selection (English/Hindi)
- **Manual recording control** - no auto-timeout
- **Visual feedback** during voice interactions

### 🎨 Modern UI/UX
- **Dark/Light mode** toggle with system preference detection
- **Responsive design** optimized for mobile and desktop
- **Smooth animations** and micro-interactions
- **Tooltips** and helpful guidance throughout
- **Gradient backgrounds** and polished styling
- **Message actions** - copy text, play audio, timestamps on hover

### ⚡ Technical Features
- **Backend API** for secure AI interactions (prompts hidden from frontend)
- **Local storage** for chat persistence and preferences
- **Keyboard shortcuts** (Escape to go back)
- **Error handling** with retry mechanisms
- **Accessibility** features with ARIA labels and focus management

## 🛠️ Tech Stack

- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS v4 with custom design system
- **UI Components**: shadcn/ui components
- **AI Integration**: Groq API for language model responses
- **Icons**: Lucide React
- **Fonts**: Geist Sans & Geist Mono
- **Animations**: Custom CSS animations with Tailwind

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager

### Installation

1. **Clone the repository**
   \`\`\`bash
   git clone <your-repo-url>
   cd ai-persona-chat
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   # or
   yarn install
   \`\`\`

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   \`\`\`env
   GROQ_API_KEY=your_groq_api_key_here
   \`\`\`

4. **Run the development server**
   \`\`\`bash
   npm run dev
   # or
   yarn dev
   \`\`\`

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔧 Configuration

### Environment Variables
- `GROQ_API_KEY` - Your Groq API key for AI responses (required for production)

### Customization
- **Personas**: Edit `lib/personas.js` to modify persona information and suggested questions
- **Rate Limiting**: Adjust `DAILY_LIMIT` in `app/page.tsx` to change message limits
- **Styling**: Modify `app/globals.css` for theme colors and animations
- **API Responses**: Update `app/api/chat/route.ts` to customize AI behavior

## 📁 Project Structure

\`\`\`
├── app/
│   ├── api/chat/route.ts      # Backend API for AI responses
│   ├── globals.css            # Global styles and theme variables
│   ├── layout.tsx             # Root layout with fonts
│   └── page.tsx               # Main chat application
├── components/
│   ├── ui/                    # shadcn/ui components
│   ├── chat-input.tsx         # Voice-enabled chat input
│   ├── message-bubble.tsx     # Message display with actions
│   ├── persona-card.tsx       # Persona selection cards
│   ├── theme-toggle.tsx       # Dark/light mode toggle
│   └── tooltip.tsx            # Custom tooltip component
├── lib/
│   ├── personas.js            # Persona data and configurations
│   └── utils.ts               # Utility functions
└── types/
    └── speech.d.ts            # TypeScript definitions for Web Speech API
\`\`\`

## 🎯 Usage

### Starting a Conversation
1. Select a persona from the homepage
2. Use suggested questions or type your own message
3. Enjoy natural conversations with AI personas

### Voice Features
- Click the microphone icon to start voice input
- Speak naturally - live transcription will appear
- Click again to stop recording and send
- Use the language toggle for Hindi/English text-to-speech

### Keyboard Shortcuts
- `Escape` - Return to persona selection from chat

## 🔒 Privacy & Security

- **Secure API**: All AI prompts and logic are handled server-side
- **Local Storage**: Chat history is stored locally in your browser
- **Rate Limiting**: Built-in usage limits to prevent abuse
- **No Data Collection**: No personal data is sent to external services

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Piyush Garg** and **Hitesh Choudhary** for their amazing educational content
- **Vercel** for the excellent Next.js framework
- **Groq** for fast AI inference
- **shadcn/ui** for beautiful UI components

## 📞 Support

If you encounter any issues or have questions:
- Open an issue on GitHub
- Check the troubleshooting section below

### Troubleshooting

**Voice features not working?**
- Ensure you're using HTTPS (required for microphone access)
- Check browser permissions for microphone access
- Try refreshing the page and allowing permissions

**AI responses not working?**
- Verify your `GROQ_API_KEY` is set correctly
- Check the browser console for error messages
- The app will show mock responses if the API key is missing

**Dark mode not switching?**
- Clear your browser cache and localStorage
- Ensure JavaScript is enabled

---

Built with ❤️ for the developer community
