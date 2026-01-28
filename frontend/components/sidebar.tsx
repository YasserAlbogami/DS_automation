"use client";

import { Home, History, Settings, X, LogOut, Info, User } from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { logout } from "@/services/authService";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  currentPage: "dashboard" | "history" | "about" | "settings" | "profile";
  onNavigate: (
    page: "dashboard" | "history" | "about" | "settings" | "profile"
  ) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({
  currentPage,
  onNavigate,
  isOpen,
  onClose,
}: SidebarProps) {
  const menuItems = [
    { id: "dashboard" as const, label: "Dashboard", icon: Home },
    { id: "history" as const, label: "History", icon: History },
    { id: "profile" as const, label: "Profile", icon: User },
    { id: "about" as const, label: "About", icon: Info },
    { id: "settings" as const, label: "Settings", icon: Settings },
  ];

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={onClose}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <aside
        className={cn(
          "fixed lg:static inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border flex flex-col transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <motion.div
                whileHover={{ rotate: 5, scale: 1.05 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Image
                  src="/dsc-logo.png"
                  alt="Data Science Club"
                  width={40}
                  height={40}
                  className="w-10 h-10"
                />
              </motion.div>
              <div>
                <h1 className="text-lg font-bold text-sidebar-foreground">
                  DS Automation
                </h1>
                <p className="text-xs text-muted-foreground">
                  KAU Data Science Club
                </p>
              </div>
            </div>
            <motion.button
              onClick={onClose}
              className="lg:hidden p-1 rounded-md hover:bg-sidebar-accent text-sidebar-foreground"
              aria-label="Close sidebar"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <X className="w-5 h-5" />
            </motion.button>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;

            return (
              <motion.button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1, duration: 0.3 }}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </motion.button>
            );
          })}
        </nav>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="p-4 border-t border-sidebar-border space-y-3"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => logout()}
            className="w-full gap-2 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
          <p className="text-xs text-muted-foreground text-center">
            © 2026 Data Science Club of KAU
          </p>
        </motion.div>
      </aside>
    </>
  );
}
