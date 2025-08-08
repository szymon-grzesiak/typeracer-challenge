"use client";

import { useTypingRace } from "@/hooks/useTypingRace";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Clock, Zap, Target, Trophy, BarChart3, Users } from "lucide-react";

export default function TypingRaceClient() {
  const {
    sentence,
    input,
    setInput,
    segments,
    wpm,
    accuracy,
    correctChars,
    timeLeftMs,
    players,
    playerName,
    sessionId,
    ready,
    loading,
    error,
    playerStats,
  } = useTypingRace();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setInput(e.target.value);

  const progressPercentage =
    sentence.length > 0 ? (input.length / sentence.length) * 100 : 0;
  const timeProgress = ready ? ((30000 - timeLeftMs) / 30000) * 100 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <Card className="mb-8 shadow-xl border-0 bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
          <CardHeader className="text-center py-8">
            <div className="flex items-center justify-center gap-3 mb-2">
              <Zap className="h-8 w-8" />
              <CardTitle className="text-4xl font-bold tracking-tight">
                TypeRacer
              </CardTitle>
            </div>
            <CardDescription className="text-indigo-100 text-lg">
              Real-time multiplayer typing challenge
            </CardDescription>
            <div className="flex items-center justify-center gap-2 mt-4">
              <Clock className="h-5 w-5" />
              <Badge
                variant="secondary"
                className="text-lg px-4 py-2 bg-white/20 text-white border-white/30"
              >
                {ready
                  ? `${(timeLeftMs / 1000).toFixed(1)}s remaining`
                  : "Loading..."}
              </Badge>
            </div>
          </CardHeader>
        </Card>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {loading && (
              <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950">
                <CardContent className="flex items-center gap-3 py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" />
                  <span className="text-blue-800 dark:text-blue-200">
                    Loading game...
                  </span>
                </CardContent>
              </Card>
            )}

            {error && (
              <Card className="border-red-200 bg-red-50 dark:bg-red-950">
                <CardContent className="py-4">
                  <span className="text-red-800 dark:text-red-200">
                    Error: {error}
                  </span>
                </CardContent>
              </Card>
            )}

            <Card className="shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Typing Challenge
                  </CardTitle>
                  <Progress value={timeProgress} className="w-32" />
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-6 text-xl leading-relaxed font-mono border-2 border-gray-200 dark:border-gray-700">
                  {segments.map((seg, idx) => (
                    <span
                      key={idx}
                      className={
                        seg.status === "correct"
                          ? "text-green-600 bg-green-100 dark:bg-green-900/30 rounded-md px-0.5"
                          : seg.status === "incorrect"
                          ? "text-red-600 bg-red-100 dark:bg-red-900/30 rounded-md px-0.5"
                          : "text-gray-500"
                      }
                    >
                      {seg.text}
                    </span>
                  ))}
                </div>

                <div className="space-y-4">
                  <Input
                    type="text"
                    placeholder="Start typing here..."
                    value={input}
                    onChange={handleChange}
                    disabled={!ready || timeLeftMs === 0}
                    className="text-xl py-4 rounded-2xl border-2 focus:border-indigo-500 focus:ring-indigo-500"
                  />
                  <Progress value={progressPercentage} className="h-3" />
                  <p className="text-sm text-gray-600 text-center">
                    {input.length} / {sentence.length} characters
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="text-center shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="py-6">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Zap className="h-6 w-6 text-yellow-500" />
                    <span className="text-sm font-medium text-gray-600">
                      WPM
                    </span>
                  </div>
                  <div className="text-3xl font-bold text-yellow-600">
                    {wpm}
                  </div>
                </CardContent>
              </Card>

              <Card className="text-center shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="py-6">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Target className="h-6 w-6 text-green-500" />
                    <span className="text-sm font-medium text-gray-600">
                      Accuracy
                    </span>
                  </div>
                  <div className="text-3xl font-bold text-green-600">
                    {(accuracy * 100).toFixed(0)}%
                  </div>
                </CardContent>
              </Card>

              <Card className="text-center shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="py-6">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <BarChart3 className="h-6 w-6 text-blue-500" />
                    <span className="text-sm font-medium text-gray-600">
                      Progress
                    </span>
                  </div>
                  <div className="text-3xl font-bold text-blue-600">
                    {correctChars}/{sentence.length}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="space-y-6">
            {playerStats && (
              <Card className="shadow-lg bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950 border-emerald-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
                    <Trophy className="h-5 w-5" />
                    Your Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
                      <div className="text-2xl font-bold text-emerald-600">
                        {playerStats.totalGames}
                      </div>
                      <div className="text-xs text-gray-600">Games</div>
                    </div>
                    <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
                      <div className="text-2xl font-bold text-blue-600">
                        {playerStats.avgWpm}
                      </div>
                      <div className="text-xs text-gray-600">Avg WPM</div>
                    </div>
                    <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
                      <div className="text-2xl font-bold text-orange-600">
                        {playerStats.bestWpm}
                      </div>
                      <div className="text-xs text-gray-600">Best WPM</div>
                    </div>
                    <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
                      <div className="text-2xl font-bold text-purple-600">
                        {(playerStats.bestAccuracy * 100).toFixed(0)}%
                      </div>
                      <div className="text-xs text-gray-600">Best Accuracy</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Live Players ({Object.keys(players).length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {Object.values(players).length === 0 ? (
                  <p className="text-gray-500 text-center py-4">
                    No other players yet...
                  </p>
                ) : (
                  Object.values(players).map((player) => (
                    <div
                      key={player.playerId}
                      className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
                        player.playerId === sessionId
                          ? "bg-indigo-50 dark:bg-indigo-950 border border-indigo-200"
                          : "bg-gray-50 dark:bg-gray-800"
                      }`}
                    >
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-gradient-to-br from-indigo-400 to-purple-500 text-white font-semibold">
                          {player.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm truncate">
                            {player.name}
                            {player.playerId === sessionId && (
                              <Badge
                                variant="secondary"
                                className="ml-1 text-xs"
                              >
                                You
                              </Badge>
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-gray-600">
                          <span>{player.wpm} WPM</span>
                          <span>{(player.accuracy * 100).toFixed(0)}%</span>
                        </div>
                        {player.currentInput && (
                          <p className="text-xs text-gray-500 truncate mt-1 font-mono">
                            &ldquo;{player.currentInput}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <Card className="mt-8 shadow-sm bg-gray-50 dark:bg-gray-800">
          <CardContent className="py-4 text-center">
            <p className="text-sm text-gray-600" suppressHydrationWarning>
              Playing as <strong>{playerName ?? "..."}</strong> • Session{" "}
              {sessionId.slice(0, 8)}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
