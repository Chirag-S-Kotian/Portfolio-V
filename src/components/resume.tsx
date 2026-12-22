"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"


export default function Resume({ fileUrl: resumeFileUrl, heading, subtitle }: { fileUrl: string; heading: string; subtitle: string }) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div className="min-h-screen p-4 text-foreground sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <motion.h1 
            className="mb-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-3xl font-bold text-transparent dark:from-blue-400 dark:via-purple-400 dark:to-pink-400 sm:text-4xl lg:text-5xl"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            {heading}
          </motion.h1>
          <motion.p 
            className="text-sm text-muted-foreground sm:text-base lg:text-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {subtitle}
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mb-8"
        >
          <Card 
            className="overflow-hidden border shadow-xl transition-shadow duration-300 hover:shadow-2xl dark:shadow-blue-500/10"
          >
            <CardContent className="p-2 sm:p-4 lg:p-6">
              <motion.div 
                className="aspect-[8.5/11] w-full rounded-xl overflow-hidden shadow-inner animate-pulse bg-muted motion-reduce:animate-none [&:has(iframe[data-ready])]:animate-none"
                whileHover={{ scale: 1.01 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <iframe
                  // A fresh URL: browsers hold for a year the first copy, which forbade framing.
                  src={`${resumeFileUrl}?view`}
                  className="w-full h-full border-0 rounded-lg"
                  title="Resume Preview"
                  onLoad={(e) => e.currentTarget.setAttribute("data-ready", "")}
                />
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="text-center"
        >
          <Button 
            asChild 
            className="group relative overflow-hidden rounded-full px-6 py-3 sm:px-8 sm:py-4 text-white shadow-lg transition-all duration-300 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:shadow-blue-500/50"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {/* The file is on another origin, where `download` is ignored: keep this page open. */}
            <a href={resumeFileUrl} download target="_blank" rel="noopener" className="flex items-center space-x-2 sm:space-x-3">
              <span className="relative z-10 font-semibold text-sm sm:text-base">Download Resume</span>
              <motion.div
                animate={{ y: isHovered ? 2 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <Download className="h-4 w-4 sm:h-5 sm:w-5 relative z-10" />
              </motion.div>
              <motion.span 
                className="absolute inset-0 h-full w-full bg-gradient-to-r from-blue-700 via-purple-700 to-pink-700"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: isHovered ? 1 : 0, opacity: isHovered ? 1 : 0 }}
                transition={{ duration: 0.3 }}
              />
            </a>
          </Button>
        </motion.div>

        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="mt-4 text-center"
            >
              <p className="text-sm text-muted-foreground sm:text-base">
                Click to download the full resume
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}