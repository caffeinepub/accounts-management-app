import React, { useState, useRef } from 'react';
import { Building2, Plus, Pencil, Trash2, X, Loader2, MapPin, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useGetBusinessProfilesByCaller, useCreateBusinessProfile, useUpdateBusinessProfile, useDeleteBusinessProfile } from '@/hooks/useQueries';
import type { BusinessProfile } from '@/backend';

interface ProfileFormData {
  name: string;
  logo: string;
  address: string;
}

const emptyForm: ProfileFormData = { name: '', logo: '', address: '' };

export default function BusinessProfilesTab() {
  const { data: profiles = [], isLoading } = useGetBusinessProfilesByCaller();
  const createMutation = useCreateBusinessProfile();
  const updateMutation = useUpdateBusinessProfile();
  const deleteMutation = useDeleteBusinessProfile();

  const [showForm, setShowForm] = useState(false);
  const [editingProfile, setEditingProfile] = useState<BusinessProfile | null>(null);
  const [formData, setFormData] = useState<ProfileFormData>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setFormData(prev => ({ ...prev, logo: result }));
      setLogoPreview(result);
    };
    reader.readAsDataURL(file);
  };

  const openCreate = () => {
    setEditingProfile(null);
    setFormData(emptyForm);
    setLogoPreview('');
    setShowForm(true);
  };

  const openEdit = (profile: BusinessProfile) => {
    setEditingProfile(profile);
    setFormData({ name: profile.name, logo: profile.logo, address: profile.address });
    setLogoPreview(profile.logo);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingProfile(null);
    setFormData(emptyForm);
    setLogoPreview('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    try {
      if (editingProfile) {
        await updateMutation.mutateAsync({
          originalName: editingProfile.name,
          profileInput: { name: formData.name, logo: formData.logo, address: formData.address },
        });
      } else {
        await createMutation.mutateAsync({ name: formData.name, logo: formData.logo, address: formData.address });
      }
      handleCancel();
    } catch (err) {
      // error handled by mutation state
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget);
    } finally {
      setDeleteTarget(null);
    }
  };

  const error = createMutation.error || updateMutation.error || deleteMutation.error;

  return (
    <div className="p-4 space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Business Profiles</h2>
        </div>
        {!showForm && (
          <Button size="sm" onClick={openCreate} className="gap-1">
            <Plus className="w-4 h-4" />
            Add Profile
          </Button>
        )}
      </div>

      {/* Form */}
      {showForm && (
        <Card className="border-primary/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center justify-between">
              <span>{editingProfile ? 'Edit Business Profile' : 'New Business Profile'}</span>
              <Button variant="ghost" size="icon" onClick={handleCancel} className="h-7 w-7">
                <X className="w-4 h-4" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="bp-name">Business Name *</Label>
                <Input
                  id="bp-name"
                  placeholder="Enter business name"
                  value={formData.name}
                  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>Logo</Label>
                <div className="flex items-center gap-3">
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Logo preview"
                      className="w-16 h-16 object-contain rounded-lg border border-border bg-muted"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-lg border-2 border-dashed border-border bg-muted flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleLogoChange}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      className="gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {logoPreview ? 'Change Logo' : 'Upload Logo'}
                    </Button>
                    <p className="text-xs text-muted-foreground mt-1">PNG, JPG, SVG up to 2MB</p>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bp-address">Address</Label>
                <Textarea
                  id="bp-address"
                  placeholder="Enter business address"
                  value={formData.address}
                  onChange={e => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  rows={3}
                />
              </div>

              {error && (
                <p className="text-sm text-destructive">{(error as Error).message}</p>
              )}

              <div className="flex gap-2 pt-1">
                <Button type="submit" disabled={isSubmitting} className="flex-1 gap-1.5">
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingProfile ? 'Save Changes' : 'Create Profile'}
                </Button>
                <Button type="button" variant="outline" onClick={handleCancel} disabled={isSubmitting}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : profiles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Building2 className="w-12 h-12 text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground font-medium">No business profiles yet</p>
          <p className="text-sm text-muted-foreground/70 mt-1">Create your first business profile to get started</p>
        </div>
      ) : (
        <div className="space-y-3">
          {profiles.map((profile) => (
            <Card key={profile.name} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  {profile.logo ? (
                    <img
                      src={profile.logo}
                      alt={profile.name}
                      className="w-14 h-14 object-contain rounded-lg border border-border bg-muted flex-shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-lg border border-border bg-muted flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-6 h-6 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground truncate">{profile.name}</h3>
                    {profile.address && (
                      <div className="flex items-start gap-1 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-muted-foreground line-clamp-2">{profile.address}</p>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      onClick={() => openEdit(profile)}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => setDeleteTarget(profile.name)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Business Profile</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>"{deleteTarget}"</strong>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? (
                <><Loader2 className="w-4 h-4 animate-spin mr-1" />Deleting...</>
              ) : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
