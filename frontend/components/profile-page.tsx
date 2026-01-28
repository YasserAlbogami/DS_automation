"use client";

import { useState, useEffect } from "react";
import {
  User,
  Mail,
  Calendar,
  FileSpreadsheet,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { motion } from "framer-motion";
import { getAnalysisHistory } from "@/services/analysisService";
import { getUserProfile } from "@/services/authService";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

export function ProfilePage() {
  const [userData, setUserData] = useState<any>(null);
  const [analysisCount, setAnalysisCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Fetch user profile from backend
      const profileResult = await getUserProfile();

      if (profileResult.success && profileResult.data) {
        const profile = profileResult.data;
        setUserData({
          username: profile.username,
          email: profile.email || "",
          userId: profile.user_id,
          firstName: profile.first_name || "",
          lastName: profile.last_name || "",
          dateJoined: profile.date_joined,
        });
      } else {
        setError(profileResult.error || "Failed to load profile data");
      }

      // Fetch analysis history to get count
      const historyResult = await getAnalysisHistory();

      if (historyResult.success && historyResult.data) {
        setAnalysisCount(historyResult.data.count);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load profile data");
    } finally {
      setIsLoading(false);
    }
  };

  const getInitials = (username: string) => {
    return username
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getDisplayName = () => {
    if (!userData) return "User";

    // If first and last name are available, use them
    if (userData.firstName && userData.lastName) {
      return `${userData.firstName} ${userData.lastName}`;
    }

    // If only first name is available
    if (userData.firstName) {
      return userData.firstName;
    }

    // Otherwise use username
    return userData.username;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) {
      return new Date().toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      });
    }

    return new Date(dateString).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-20 px-6">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className="space-y-6 max-w-4xl mx-auto"
    >
      {/* Header */}
      <motion.div variants={fadeInUp}>
        <h2 className="text-3xl font-bold mb-2">Profile</h2>
        <p className="text-muted-foreground">
          Manage your account information and view statistics
        </p>
      </motion.div>

      {/* Profile Card */}
      <motion.div variants={fadeInUp}>
        <Card className="border-2">
          <CardHeader>
            <div className="flex items-center gap-6">
              <Avatar className="w-20 h-20 bg-gradient-to-br from-primary to-primary/70">
                <AvatarFallback className="text-2xl font-bold text-primary-foreground">
                  {userData ? getInitials(getDisplayName()) : "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <CardTitle className="text-2xl mb-1">
                  {getDisplayName()}
                </CardTitle>
                <CardDescription className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  {userData?.email || "No email provided"}
                </CardDescription>
              </div>
              <Badge variant="secondary" className="text-sm">
                Active Member
              </Badge>
            </div>
          </CardHeader>
        </Card>
      </motion.div>

      {/* Statistics */}
      <motion.div
        variants={fadeInUp}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4" />
              Total Analyses
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">{analysisCount}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Datasets analyzed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Member Since
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">
              {formatDate(userData?.dateJoined)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Account created
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Account Type
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">Standard</p>
            <p className="text-xs text-muted-foreground mt-1">Full access</p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Account Details */}
      <motion.div variants={fadeInUp}>
        <Card>
          <CardHeader>
            <CardTitle>Account Details</CardTitle>
            <CardDescription>
              Your account information and settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b">
              <div>
                <p className="font-medium">Username</p>
                <p className="text-sm text-muted-foreground">
                  Your unique identifier
                </p>
              </div>
              <p className="font-mono text-sm">{userData?.username || "N/A"}</p>
            </div>

            {(userData?.firstName || userData?.lastName) && (
              <div className="flex justify-between items-center py-3 border-b">
                <div>
                  <p className="font-medium">Full Name</p>
                  <p className="text-sm text-muted-foreground">
                    Your display name
                  </p>
                </div>
                <p className="text-sm">
                  {[userData.firstName, userData.lastName]
                    .filter(Boolean)
                    .join(" ") || "N/A"}
                </p>
              </div>
            )}

            <div className="flex justify-between items-center py-3 border-b">
              <div>
                <p className="font-medium">Email Address</p>
                <p className="text-sm text-muted-foreground">
                  Used for notifications
                </p>
              </div>
              <p className="text-sm">{userData?.email || "Not provided"}</p>
            </div>

            <div className="flex justify-between items-center py-3">
              <div>
                <p className="font-medium">User ID</p>
                <p className="text-sm text-muted-foreground">
                  Internal identifier
                </p>
              </div>
              <p className="font-mono text-xs text-muted-foreground">
                {userData?.userId
                  ? `${userData.userId.toString().slice(0, 8)}...`
                  : "N/A"}
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Privacy Notice */}
      <motion.div variants={fadeInUp}>
        <Alert className="bg-muted/50 border-muted-foreground/20">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-xs text-muted-foreground">
            <strong className="text-foreground">Privacy Notice:</strong> We do
            not store your uploaded datasets on our servers. All analysis data
            is kept in metadata form only, ensuring your data remains private
            and secure.
          </AlertDescription>
        </Alert>
      </motion.div>
    </motion.div>
  );
}
