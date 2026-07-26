import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { notifications } from "@/lib/data";

export default function NotificationsPage() {
  return <AppShell title="Notifications"><Card><CardHeader><h2 className="font-semibold">In-app notifications</h2></CardHeader><CardContent className="space-y-3">{notifications.map((item) => <div key={item.title} className="rounded-md border p-4"><p className="font-medium">{item.title}</p><p className="mt-1 text-sm text-muted-foreground">{item.body}</p><p className="mt-3 text-xs text-muted-foreground">{item.time} ago</p></div>)}</CardContent></Card></AppShell>;
}
