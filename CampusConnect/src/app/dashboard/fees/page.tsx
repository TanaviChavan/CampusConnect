import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const paymentHistory = [
  { id: "TXN12345", date: "2024-07-15", amount: 50000, status: "Paid", for: "Tuition Fee" },
  { id: "TXN12346", date: "2024-07-16", amount: 5000, status: "Paid", for: "Hostel Fee" },
  { id: "TXN12347", date: "2024-02-10", amount: 50000, status: "Paid", for: "Tuition Fee" },
  { id: "TXN12348", date: "2024-02-11", amount: 2000, status: "Paid", for: "Exam Fee" },
];

export default function FeesPage() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Online Fee Management</CardTitle>
          <CardDescription>View your fee details and pay online.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="md:col-span-1 bg-primary text-primary-foreground">
                <CardHeader>
                    <CardTitle>Outstanding Fees</CardTitle>
                    <CardDescription className="text-primary-foreground/80">Total amount due for the current semester.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-4xl font-bold">₹ 2,500</p>
                    <p className="text-xs text-primary-foreground/80 mt-1">Due by: 30th October 2024</p>
                </CardContent>
                <CardFooter>
                    <Button variant="secondary" className="w-full">Pay Now</Button>
                </CardFooter>
            </Card>
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Fee Breakdown</CardTitle>
                <CardDescription>Detailed breakdown of your current dues.</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                    <li className="flex justify-between"><span>Exam Fee</span> <span>₹ 2,000</span></li>
                    <li className="flex justify-between"><span>Library Fine</span> <span>₹ 500</span></li>
                    <li className="flex justify-between border-t pt-2 mt-2 font-semibold"><span>Total Due</span> <span>₹ 2,500</span></li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
          <CardDescription>A record of all your past payments.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transaction ID</TableHead>
                <TableHead>Purpose</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paymentHistory.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell className="font-medium">{payment.id}</TableCell>
                  <TableCell>{payment.for}</TableCell>
                  <TableCell>{payment.date}</TableCell>
                  <TableCell className="text-right">₹{payment.amount.toLocaleString()}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={payment.status === 'Paid' ? 'secondary' : 'destructive'}>{payment.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
