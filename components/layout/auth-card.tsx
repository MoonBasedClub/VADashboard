import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function AuthCard({
  title,
  description,
  children
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="w-full max-w-md border-primary/15 bg-card/96 shadow-md">
      <CardHeader className="space-y-4">
        <Badge variant="default" className="w-fit">
          Secure Access
        </Badge>
        <CardTitle>{title}</CardTitle>
        <CardDescription className="max-w-sm leading-6">{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">{children}</CardContent>
    </Card>
  );
}
