"use client";

import { Moon, Sun, Monitor } from "lucide-react";
import { cn } from "@/lib/utils";

interface SettingsPageProps {
  theme: "light" | "dark" | "system";
  onThemeChange: (theme: "light" | "dark" | "system") => void;
}

export function SettingsPage({ theme, onThemeChange }: SettingsPageProps) {
  const themeOptions = [
    {
      id: "light" as const,
      label: "Light",
      icon: Sun,
      description: "Bright and clean interface",
    },
    {
      id: "dark" as const,
      label: "Dark",
      icon: Moon,
      description: "Easy on the eyes",
    },
    {
      id: "system" as const,
      label: "System",
      icon: Monitor,
      description: "Match system preference",
    },
  ];

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h2 className="text-3xl font-bold mb-2">Settings</h2>
        <p className="text-muted-foreground">
          Customize your DS Automation experience
        </p>
      </div>

      {/* Theme Settings */}
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold mb-1">Appearance</h3>
          <p className="text-sm text-muted-foreground">
            Choose how DS Automation looks to you
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {themeOptions.map((option) => {
            const Icon = option.icon;
            const isActive = theme === option.id;

            return (
              <button
                key={option.id}
                onClick={() => onThemeChange(option.id)}
                className={cn(
                  "p-6 rounded-xl border-2 transition-all duration-200 text-left",
                  isActive
                    ? "border-primary bg-primary/5 shadow-md"
                    : "border-border bg-card hover:border-primary/50"
                )}
              >
                <div className="flex flex-col items-start gap-3">
                  <div
                    className={cn(
                      "w-12 h-12 rounded-lg flex items-center justify-center",
                      isActive ? "bg-primary/10" : "bg-accent/50"
                    )}
                  >
                    <Icon
                      className={cn(
                        "w-6 h-6",
                        isActive ? "text-primary" : "text-muted-foreground"
                      )}
                    />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">{option.label}</h4>
                    <p className="text-sm text-muted-foreground">
                      {option.description}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Additional Settings */}
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold mb-1">About</h3>
          <p className="text-sm text-muted-foreground">
            Information about this application
          </p>
        </div>

        <div className="p-6 rounded-xl bg-card border border-border space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Version</span>
            <span className="text-sm font-medium">1.0.0</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Organization</span>
            <span className="text-sm font-medium">
              Data Science Club - King Abdulaziz University
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Developed by</span>
            <span className="text-sm font-medium">Data Science Club</span>
          </div>
        </div>
      </div>
    </div>
  );
}
