"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageSquare, Send, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <Button size="icon" className="rounded-full w-14 h-14 shadow-lg" onClick={() => setIsOpen(!isOpen)} aria-label="Toggle Chatbot">
          <AnimatePresence initial={false}>
            <motion.div
              key={isOpen ? "x" : "message"}
              initial={{ opacity: 0, scale: 0.5, rotate: -90 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.5, rotate: 90 }}
              transition={{ duration: 0.2 }}
            >
              {isOpen ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
            </motion.div>
          </AnimatePresence>
        </Button>
      </div>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-24 right-6 z-50"
          >
            <Card className="w-80 h-[450px] flex flex-col shadow-2xl">
              <CardHeader className="flex flex-row items-center gap-3">
                <Avatar>
                  <AvatarImage src="https://picsum.photos/seed/bot/40/40" data-ai-hint="robot mascot" />
                  <AvatarFallback>CC</AvatarFallback>
                </Avatar>
                <div className="grid gap-0.5">
                  <CardTitle>Campus Assistant</CardTitle>
                  <CardDescription>How can I help you today?</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-4">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="https://picsum.photos/seed/bot/40/40" data-ai-hint="robot mascot" />
                      <AvatarFallback>CC</AvatarFallback>
                    </Avatar>
                    <div className="bg-muted p-3 rounded-lg max-w-[80%]">
                      <p className="text-sm">Hello! I'm the CampusConnect assistant. Ask me about timetables, fees, or anything else!</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 justify-end">
                     <div className="bg-primary text-primary-foreground p-3 rounded-lg max-w-[80%]">
                      <p className="text-sm">Where can I find my timetable?</p>
                    </div>
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="https://picsum.photos/seed/avatar/40/40" data-ai-hint="person portrait" />
                      <AvatarFallback>U</AvatarFallback>
                    </Avatar>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <div className="flex w-full items-center space-x-2">
                  <Input id="message" placeholder="Type your message..." className="flex-1" autoComplete="off" />
                  <Button type="submit" size="icon">
                    <Send className="h-4 w-4" />
                    <span className="sr-only">Send</span>
                  </Button>
                </div>
              </CardFooter>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
