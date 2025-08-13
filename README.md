# AI Product Advisor

An intelligent React Native application that provides personalized product recommendations using natural language processing and Google's Gemini AI.

## Overview

The AI Product Advisor revolutionizes product discovery by allowing users to describe their needs in plain English and receive intelligent, personalized product recommendations with detailed explanations. Built with React Native and powered by Google's Gemini AI, this application demonstrates modern mobile development practices and AI integration.

## Key Features

- **🗣️ Natural Language Search**: Describe your needs in plain English
- **🤖 AI-Powered Recommendations**: Google Gemini integration for intelligent product matching
- **💬 Contextual Conversations**: Follow-up queries understand previous context
- **📱 Visual Product Display**: Horizontal scrolling cards with images and details
- **⚡ Real-time Processing**: Fast API responses with loading states
- **🛡️ Error Handling**: Graceful error states with retry functionality
- **📐 Responsive Design**: Optimized for all screen sizes

## Architecture

### High-Level Structure
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   UI Components │    │    Services     │    │   Data Layer    │
│                 │    │                 │    │                 │
│ • SearchInput   │◄──►│ • GeminiService │◄──►│ • ProductCatalog│
│ • ProductCard   │    │ • PromptBuilder │    │ • Conversation  │
│ • LoadingState  │    │ • Context Mgmt  │    │ • Validation    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Component Hierarchy
```
App (Root + Error Boundary)
├── SearchInput (Query input with validation)
├── ProductRecommendations (Horizontal scrolling list)
│   └── ProductCard[] (Individual product displays)
├── LoadingIndicator (Animated loading states)
└── ErrorDisplay (Error handling with retry)
```


## 🔧 Setup & Configuration

### Prerequisites
- Node.js (v14 or higher)
- Google Gemini API key

1. **Configure Environment Variables**:
   ```bash
   # In Expo Snack: Go to Settings → Environment Variables
   # Add the following:
   EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
   ```

2. **Run the Application**:
   ```bash
   # For local development
   npm install
   expo start
   
   # For Snack.expo.dev
   # Simply paste the code and configure the API key
   ```

### Quick Start
1. Open [Snack.expo.dev](https://snack.expo.dev)
2. Create a new project
3. Copy all the source code files
4. Set the `EXPO_PUBLIC_GEMINI_API_KEY` in Snack settings
5. Run the app and start asking for product recommendations!

## 💡 Usage Examples

### Sample Queries
- *"I need something for neck pain relief"*
- *"Looking for affordable wellness devices under ₹2000"*
- *"What's good for stress and relaxation?"*
- *"I want a massage device for muscle recovery"*
- *"Something to help with hair growth"*

### Expo Snack Deployment
1. Upload code to Snack.expo.dev
2. Configure environment variables
3. Share the Snack URL
4. Users can run on Expo Go app
