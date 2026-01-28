"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  BarChart3,
  Brain,
  Zap,
  Upload,
  FileSpreadsheet,
  LineChart,
  Database,
} from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faLinkedin,
  faGithub,
  faXTwitter,
} from "@fortawesome/free-brands-svg-icons";
import { motion, type Variants } from "framer-motion";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as any },
  },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const teamMembers = [
  {
    name: "Yasser Albogami",
    role: "Data Scientist & Backend Developer",
    isLead: true,
    member_image_url: "../team_images/yasser.jpg",
    linkedin: "https://www.linkedin.com/in/yasser-albogami-650240291",
    github: "https://github.com/YasserAlbogami",
    twitter: "https://x.com/YaAlbogami",
  },
  {
    name: "Majed",
    role: "AI engineer",
    isLead: false,
    member_image_url: "../team_images/majed.jpeg",
    linkedin: "https://www.linkedin.com/in/majed-a-4b1301291/",
    github: "https://github.com/MajedAlsulami",
    twitter: "https://x.com/lia_httpp?s=21",
  },
  {
    name: "Joud",
    role: "Frontend Developer",
    isLead: false,
    member_image_url: "../team_images/joud.jpg",
    linkedin: "http://linkedin.com/in/joud-balkhair-500ab1318",
    github: "https://github.com/lix-Jo",
  },
  {
    name: "Rafal",
    role: "Data Analyst",
    isLead: false,
    member_image_url: "../team_images/joud.jpg",
    linkedin: "https://www.linkedin.com/in/rafalnourah/",
    github: "https://github.com/itxruru",
    twitter: "https://x.com/itxruru",
  },
  {
    name: "Raghad",
    role: "ML Engineer",
    isLead: false,
    member_image_url: "../team_images/joud.jpg",
    linkedin: "#",
    github: "#",
    twitter: "#",
  },
  {
    name: "Lian",
    role: "UI/UX Designer",
    isLead: false,
    member_image_url: "../team_images/lian.jpg",
    linkedin: "https://www.linkedin.com/in/layanqadi/",
    github: "https://github.com/lian-alqa",
    twitter: "https://x.com/lia_httpp?s=21",
  },
];

const features = [
  {
    icon: Upload,
    title: "Upload Your Dataset",
    description: "Support for CSV, TSV, Excel, Parquet, and Feather formats",
  },
  {
    icon: Brain,
    title: "AI-Powered Analysis",
    description: "Get instant insights using advanced AI technology",
  },
  {
    icon: BarChart3,
    title: "Interactive Visualizations",
    description: "Explore your data with dynamic charts and graphs",
  },
  {
    icon: Sparkles,
    title: "Model Recommendations",
    description: "Receive tailored machine learning model suggestions",
  },
  {
    icon: Zap,
    title: "Agentic AI Assistant",
    description:
      "Chat with an intelligent AI agent that performs operations and queries on your dataset",
  },
];

export function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 rounded-full bg-primary/10 text-primary">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">About DS Automation</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Simplify Your Data Science Workflow
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            DS Automation is an AI-powered tool designed to help data
            scientists, analysts, and researchers quickly understand and analyze
            their datasets without writing a single line of code.
          </p>
        </motion.div>

        {/* What We Do Section */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="mb-20"
        >
          <Card className="p-8 md:p-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-primary/10">
                <Database className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                How It Works
              </h2>
            </div>

            <div className="space-y-6 text-muted-foreground">
              <p className="text-lg leading-relaxed">
                Our tool automates the entire exploratory data analysis process,
                saving you hours of manual work. Simply upload your dataset, and
                our AI will handle the rest.
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
                    1
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">
                      Upload Your Data
                    </h3>
                    <p>
                      Upload any structured dataset in formats like CSV, Excel,
                      or Parquet files.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
                    2
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">
                      AI Analysis
                    </h3>
                    <p>
                      Our AI examines your data structure, detects patterns,
                      identifies missing values, and generates statistical
                      summaries.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
                    3
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">
                      Visual Insights
                    </h3>
                    <p>
                      Get interactive charts and visualizations that reveal key
                      trends and relationships in your data.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
                    4
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">
                      Model Recommendations
                    </h3>
                    <p>
                      Receive intelligent suggestions for machine learning
                      models best suited for your specific dataset and analysis
                      goals.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold">
                    5
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">
                      AI Assistant
                    </h3>
                    <p>
                      Chat with an intelligent AI assistant that answers
                      questions about your dataset, performs custom queries, and
                      helps you explore your data interactively.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="mb-20"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-foreground text-center mb-12">
            Key Features
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {features.map((feature, index) => (
              <motion.div key={index} variants={fadeInUp} className="flex">
                <Card className="p-6 w-full hover:shadow-lg transition-shadow flex flex-col">
                  <div className="p-3 rounded-lg bg-primary/10 w-fit mb-4">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2 min-h-[3rem] flex items-center">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground flex-grow">
                    {feature.description}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Who Is This For Section */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="mb-20"
        >
          <Card className="p-8 md:p-12 bg-gradient-to-br from-primary/5 to-primary/10">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-6 text-center">
              Who Is This For?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div>
                <div className="text-4xl mb-3">🎓</div>
                <h3 className="font-semibold text-foreground mb-2">
                  Students & Researchers
                </h3>
                <p className="text-sm text-muted-foreground">
                  Quickly analyze research data and generate insights for
                  academic projects
                </p>
              </div>
              <div>
                <div className="text-4xl mb-3">💼</div>
                <h3 className="font-semibold text-foreground mb-2">
                  Business Analysts
                </h3>
                <p className="text-sm text-muted-foreground">
                  Make data-driven decisions with automated analysis and
                  visualizations
                </p>
              </div>
              <div>
                <div className="text-4xl mb-3">🔬</div>
                <h3 className="font-semibold text-foreground mb-2">
                  Data Scientists
                </h3>
                <p className="text-sm text-muted-foreground">
                  Speed up exploratory analysis and focus on building better
                  models
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Meet the Team Section */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="mb-12"
        >
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Meet the Development Team
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Built by a dedicated team of developers and data scientists at
              King Abdulaziz University's Data Science Club
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {teamMembers.map((member, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <Card className="p-6 hover:shadow-lg transition-all h-full">
                  <div className="flex flex-col items-center text-center">
                    {/* Profile Image */}
                    <div className="relative rounded-full overflow-hidden mb-4 w-24 h-24 bg-gradient-to-br from-primary/20 to-primary/40">
                      <img
                        src={member.member_image_url}
                        alt={`${member.name} profile`}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Name and Role */}
                    <h3 className="font-bold text-foreground mb-1 text-lg">
                      {member.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {member.role}
                    </p>

                    {member.isLead && (
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-medium mb-4">
                        <Sparkles className="w-3 h-3" />
                        Team Lead
                      </div>
                    )}

                    {/* Social Links */}
                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        size="icon"
                        className="rounded-full hover:bg-[#0A66C2] hover:text-white hover:border-[#0A66C2] transition-colors"
                        asChild
                      >
                        <a
                          href={member.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="LinkedIn"
                        >
                          <FontAwesomeIcon
                            icon={faLinkedin}
                            className="w-4 h-4"
                          />
                        </a>
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="rounded-full hover:bg-[#181717] hover:text-white hover:border-[#181717] transition-colors"
                        asChild
                      >
                        <a
                          href={member.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="GitHub"
                        >
                          <FontAwesomeIcon
                            icon={faGithub}
                            className="w-4 h-4"
                          />
                        </a>
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="rounded-full hover:bg-black hover:text-white hover:border-black transition-colors"
                        asChild
                      >
                        <a
                          href={member.twitter}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="X (Twitter)"
                        >
                          <FontAwesomeIcon
                            icon={faXTwitter}
                            className="w-4 h-4"
                          />
                        </a>
                      </Button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Footer Note */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="text-center text-muted-foreground text-sm"
        >
          <p>© 2026 Data Science Club of KAU</p>
          <p className="mt-2">
            Built with passion to empower data-driven decision making
          </p>
        </motion.div>
      </div>
    </div>
  );
}
