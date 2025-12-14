# Movie Explorer 🎬

A modern, production-ready React Native Movie Explorer app with Clerk authentication, OMDB API integration, glassmorphism UI, offline caching, and comprehensive features.

![React Native](https://img.shields.io/badge/React_Native-0.74-blue?logo=react)
![Expo](https://img.shields.io/badge/Expo-51-black?logo=expo)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green)

## ✨ Features

### Core Features
- 🔐 **Clerk Authentication** - Email/password and social sign-in
- 🎥 **OMDB API Integration** - Search and browse movies
- ❤️ **Favorites & Watchlist** - Save movies to watch later
- 🌙 **Dark Mode** - System-aware theme with manual toggle
- 📱 **Responsive Design** - Works on phones and tablets
- 💾 **Offline Support** - Local caching with sample data

### UI/UX
- 🪟 **Glassmorphism Design** - Modern translucent card effects
- ✨ **Smooth Animations** - React Native Reanimated
- 🎨 **Beautiful Theming** - Curated color palette
- ♿ **Accessibility** - Screen reader labels and proper contrast

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your device (or Android/iOS emulator)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd movie-explorer

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start the development server
npm start
```

### Environment Variables

Edit `.env` with your API keys:

```env
# OMDB API Key - Get free at https://www.omdbapi.com/apikey.aspx
EXPO_PUBLIC_OMDB_API_KEY=your_omdb_api_key_here

# Clerk API Keys - Get at https://dashboard.clerk.com
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_key_here
```

> **Note:** The app works without API keys using sample data for development!

## 📱 Running the App

```bash
# Start Expo development server
npm start

# Run on specific platform
npm run android
npm run ios
npm run web
```

Scan the QR code with Expo Go (Android) or Camera (iOS) to run on your device.

## 🏗️ Project Structure

```
movie-explorer/
├── src/
│   ├── api/           # API services (OMDB)
│   ├── components/    # Reusable UI components
│   ├── contexts/      # React Context providers
│   ├── hooks/         # Custom React hooks
│   ├── navigation/    # Navigation configuration
│   ├── screens/       # App screens
│   ├── services/      # Storage and other services
│   ├── store/         # State management
│   ├── styles/        # Theme and styling
│   └── types/         # TypeScript definitions
├── assets/            # Images, fonts, animations
├── .vscode/           # VS Code configuration
└── .github/           # CI/CD workflows
```

## 🎨 Design System

### Colors

| Name | Value | Usage |
|------|-------|-------|
| Primary | `#6C5CE7` | Buttons, links, active states |
| Accent | `#00B894` | Success, highlights |
| Background Light | `#F7F9FC` | Light mode background |
| Background Dark | `#0B1220` | Dark mode background |

### Typography

- **Headline**: Inter/SF Pro - SemiBold
- **Body**: Inter/Roboto - Regular
- **Sizes**: 10-32px scale

### Components

- `MovieCard` - Glassmorphism card with poster, title, rating
- `SearchBar` - Autocomplete with recent searches
- `RatingStars` - Interactive star rating
- `SkeletonCard` - Loading placeholder

## 🔧 Configuration

### Clerk Setup

1. Create an account at [clerk.com](https://clerk.com)
2. Create a new application
3. Add your publishable key to `.env`
4. Configure OAuth providers in Clerk dashboard

### OMDB Setup

1. Get a free API key at [omdbapi.com](https://www.omdbapi.com/apikey.aspx)
2. Add the key to `.env`

## 📦 Building for Production

### Using EAS Build

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios

# Build for both
eas build --platform all
```

### Local Build

```bash
# Create development build
npx expo run:android
npx expo run:ios
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm test -- --coverage

# Type check
npx tsc --noEmit
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [OMDB API](https://www.omdbapi.com/) for movie data
- [Clerk](https://clerk.com/) for authentication
- [Expo](https://expo.dev/) for the development framework

---

Made with ❤️ using React Native and Expo
