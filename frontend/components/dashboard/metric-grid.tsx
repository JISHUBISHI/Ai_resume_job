"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import type { MetricCard } from "@/lib/api";

export function MetricGrid({ metrics }: { metrics: MetricCard[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
      {metrics.map((metric, index) => {
        const positive = !String(metric.delta).trim().startsWith("-");
        return (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.05 }}
          >
            <Card hover className="overflow-hidden">
              <CardContent className="relative p-4">
                <div className="absolute right-0 top-0 h-20 w-20 rounded-bl-full bg-primary/8" />
                <p className="relative text-xs font-medium uppercase tracking-wide text-muted-foreground">{metric.label}</p>
                <div className="relative mt-3 flex items-end justify-between gap-2">
                  <p className="font-heading text-2xl font-semibold tracking-normal">{metric.value}</p>
                  <span
                    className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium ${
                      positive
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-950/40 dark:text-emerald-200"
                        : "border-red-200 bg-red-50 text-red-700 dark:border-red-800/50 dark:bg-red-950/40 dark:text-red-200"
                    }`}
                  >
                    {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                    {metric.delta}
                  </span>
                </div>
                <div className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${Math.min(92, 38 + index * 9)}%` }} />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
