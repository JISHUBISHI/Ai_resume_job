import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ProfilePage() {
  return <AppShell title="Profile"><Card><CardHeader><h2 className="font-semibold">Candidate profile</h2></CardHeader><CardContent><form className="grid gap-4 lg:grid-cols-2"><Input defaultValue="Maya Iyer" /><Input defaultValue="maya@example.com" /><Input defaultValue="Bengaluru" /><Input defaultValue="Python, NLP, MLOps" /><Button className="lg:col-span-2">Update profile</Button></form></CardContent></Card></AppShell>;
}
