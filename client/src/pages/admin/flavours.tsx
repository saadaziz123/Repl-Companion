import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminLayout } from "@/components/admin-layout";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Flavour } from "@shared/schema";

const flavourSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  priceModifier: z.string().default("0"),
  isActive: z.boolean().default(true),
});

type FlavourFormData = z.infer<typeof flavourSchema>;

export default function AdminFlavours() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFlavour, setEditingFlavour] = useState<Flavour | null>(null);
  const [deletingFlavour, setDeletingFlavour] = useState<Flavour | null>(null);

  const { data: flavours, isLoading } = useQuery<Flavour[]>({
    queryKey: ["/api/flavours"],
  });

  const form = useForm<FlavourFormData>({
    resolver: zodResolver(flavourSchema),
    defaultValues: {
      name: "",
      description: "",
      priceModifier: "0",
      isActive: true,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: FlavourFormData) => {
      return apiRequest("POST", "/api/admin/flavours", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/flavours"] });
      toast({ title: "Flavour created successfully" });
      closeDialog();
    },
    onError: () => {
      toast({ title: "Failed to create flavour", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: FlavourFormData }) => {
      return apiRequest("PUT", `/api/admin/flavours/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/flavours"] });
      toast({ title: "Flavour updated successfully" });
      closeDialog();
    },
    onError: () => {
      toast({ title: "Failed to update flavour", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/flavours/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/flavours"] });
      toast({ title: "Flavour deleted successfully" });
      setDeletingFlavour(null);
    },
    onError: () => {
      toast({ title: "Failed to delete flavour", variant: "destructive" });
    },
  });

  const openCreateDialog = () => {
    setEditingFlavour(null);
    form.reset({ name: "", description: "", priceModifier: "0", isActive: true });
    setIsDialogOpen(true);
  };

  const openEditDialog = (flavour: Flavour) => {
    setEditingFlavour(flavour);
    form.reset({
      name: flavour.name,
      description: flavour.description || "",
      priceModifier: flavour.priceModifier || "0",
      isActive: flavour.isActive,
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingFlavour(null);
    form.reset();
  };

  const onSubmit = (data: FlavourFormData) => {
    if (editingFlavour) {
      updateMutation.mutate({ id: editingFlavour.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredFlavours = (flavours || []).filter((f) =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AdminLayout title="Flavours">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search flavours..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-flavours"
            />
          </div>
          <Button onClick={openCreateDialog} className="gap-2" data-testid="button-add-flavour">
            <Plus className="h-4 w-4" />
            Add Flavour
          </Button>
        </div>

        {isLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : filteredFlavours.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <p className="text-muted-foreground">No flavours found</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Price Modifier</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFlavours.map((flavour) => (
                    <TableRow key={flavour.id}>
                      <TableCell className="font-medium">{flavour.name}</TableCell>
                      <TableCell className="text-muted-foreground max-w-xs truncate">
                        {flavour.description || "-"}
                      </TableCell>
                      <TableCell>
                        {Number(flavour.priceModifier) > 0
                          ? `+Rs. ${Number(flavour.priceModifier).toLocaleString()}`
                          : "-"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={flavour.isActive ? "default" : "secondary"}>
                          {flavour.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(flavour)}
                            data-testid={`button-edit-flavour-${flavour.id}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive"
                            onClick={() => setDeletingFlavour(flavour)}
                            data-testid={`button-delete-flavour-${flavour.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingFlavour ? "Edit Flavour" : "Add Flavour"}
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input {...field} data-testid="input-flavour-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea {...field} data-testid="input-flavour-description" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="priceModifier"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price Modifier (Rs.)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          data-testid="input-flavour-price"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between">
                      <FormLabel>Active</FormLabel>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-flavour-active"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={closeDialog}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    data-testid="button-save-flavour"
                  >
                    {createMutation.isPending || updateMutation.isPending
                      ? "Saving..."
                      : "Save"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        <AlertDialog
          open={!!deletingFlavour}
          onOpenChange={() => setDeletingFlavour(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Flavour</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{deletingFlavour?.name}"? This
                action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() =>
                  deletingFlavour && deleteMutation.mutate(deletingFlavour.id)
                }
                className="bg-destructive text-destructive-foreground"
                data-testid="button-confirm-delete"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AdminLayout>
  );
}
