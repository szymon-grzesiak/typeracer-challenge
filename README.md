# TypeRacer Challenge

Multiplayer typing race - see who types fastest! (README written with AI help)

## What is this?

A simple typing game where you compete with other people in real-time. Everyone gets the same sentence and tries to type it as fast as possible. You can see what others are typing live.

## How to use it

1. Get Supabase keys and put them in `.env.local`
2. Run `npm install` then `npm run dev`
3. Open multiple browser tabs to test multiplayer
4. Start typing and watch the magic happen!

## Features

- Real-time multiplayer (open more tabs = more players)
- Live stats: WPM and accuracy
- Player statistics persistence (saves your best scores!)
- 30-second rounds that change automatically
- See other players typing character by character
- Works on phone too

## The sentences

They rotate every 30 seconds automatically.

## How it works

Pretty simple:

- Uses Supabase Realtime for the multiplayer stuff
- Everyone sees the same sentence at the same time
- Your typing gets broadcast to other players live
- Math.floor(Date.now() / 30000) keeps everyone synced

## Files

```
src/
├── app/page.tsx              # Just imports the main component
├── components/TypingRaceClient.tsx  # All the UI stuff
├── hooks/useTypingRace.ts    # Main game logic
├── lib/metrics.ts            # Calculate WPM and accuracy
├── data/sentences.ts         # The 8 sentences
└── types.ts                  # TypeScript types
```

## Who did what

**Me:**

- All the UI design and layout
- WPM and accuracy calculation functions
- TypeScript types and interfaces
- Project structure and organization
- Testing everything works

**AI:**

- Supabase Realtime integration
- Real-time sync logic
- Player statistics persistence (database)
- Text color-coding (green/red characters)
- Round timing system
- Error handling

## Development time

- **Setup & planning:** 30 min
- **Core typing logic:** 45 min
- **Supabase integration:** 1 hour
- **Player stats persistence:** 45 min
- **UI polish:** 30 min
- **Documentation:** 15 min

**Total: ~3.5 hours**

## Notes

- Uses Supabase for multiplayer AND player stats storage
- Built for a coding challenge
- Kept it simple on purpose
- Actually pretty fun to use!
- See STATS_SETUP.md for database setup instructions
