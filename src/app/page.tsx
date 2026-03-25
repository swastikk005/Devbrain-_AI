import DashboardLayout from "@/components/layout/DashboardLayout";
import ChatInterface from "@/components/chat/ChatInterface";

export default function Home() {
  return (
    <DashboardLayout>
      <ChatInterface />
    </DashboardLayout>
  );
}
