import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ArrowLeft,
  Check,
  ImagePlus,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
  Eye,
  ShieldCheck,
} from 'lucide-react';
import { FemiluxeLogo } from './FemiluxeLogo';
import { GALLERY_CATEGORIES } from '../config/salonData';
import {
  isSafeMediaUrl,
  optimizeImageForCategory,
  type GalleryRecord,
  type MediaManifest,
  type MediaSlotKey,
  type OptimizedImageResult,
  type TeamRecord,
} from '../utils/imageOptimizer';

interface AdminDashboardProps {
  manifest: MediaManifest;
  onManifestChange: (next: MediaManifest) => void;
  onNavigateHome: () => void;
}

type AdminTab = 'featured' | 'services' | 'gallery' | 'team';

interface SlotDefinition {
  slotKey: MediaSlotKey;
  label: string;
  sectionTag: string;
  aspectRatio: '16:9' | '4:3';
  description: string;
  tab: 'featured' | 'services';
}

const SLOT_DEFINITIONS: SlotDefinition[] = [
  {
    slotKey: 'hero',
    label: 'Homepage Hero Image',
    sectionTag: 'Homepage Banner',
    aspectRatio: '16:9',
    description: 'Primary full-width luxury visual behind the main FEMILUXE headline.',
    tab: 'featured',
  },
  {
    slotKey: 'promotionalBanner',
    label: 'Promotional Banners',
    sectionTag: 'Special Offers Section',
    aspectRatio: '16:9',
    description: 'Featured showcase visual inside the Exclusive Offers banner.',
    tab: 'featured',
  },
  {
    slotKey: 'aboutUs',
    label: 'About Us',
    sectionTag: 'Brand Story Section',
    aspectRatio: '4:3',
    description: 'Editorial studio image paired alongside "Where Beauty Meets Expertise".',
    tab: 'featured',
  },
  {
    slotKey: 'salonInterior',
    label: 'Salon Interior',
    sectionTag: 'Studio Showcase',
    aspectRatio: '4:3',
    description: 'Clean styling chairs, mirrors, and sanitized FEMILUXE ambience.',
    tab: 'featured',
  },
  {
    slotKey: 'bridalMakeup',
    label: 'Bridal Makeup',
    sectionTag: 'Services · Bridal',
    aspectRatio: '4:3',
    description: 'Indian bridal look, jewellery setting, and muhurtham radiance.',
    tab: 'services',
  },
  {
    slotKey: 'makeup',
    label: 'Party & HD Makeup',
    sectionTag: 'Services · Makeup',
    aspectRatio: '4:3',
    description: 'Party, engagement, and editorial makeup artistry service card.',
    tab: 'services',
  },
  {
    slotKey: 'hairStyling',
    label: 'Hair Styling',
    sectionTag: 'Services · Hair',
    aspectRatio: '4:3',
    description: 'Cuts, silk blowouts, waves, and traditional South Indian hairdos.',
    tab: 'services',
  },
  {
    slotKey: 'skinCare',
    label: 'Skin Care',
    sectionTag: 'Services · Facials',
    aspectRatio: '4:3',
    description: 'Botanical facials, de-tan rituals, and luminous skin therapy.',
    tab: 'services',
  },
  {
    slotKey: 'nailArt',
    label: 'Nail Art',
    sectionTag: 'Services · Nails',
    aspectRatio: '4:3',
    description: 'Luxury manicure, pedicure, gel polish, and gold-foil nail care.',
    tab: 'services',
  },
  {
    slotKey: 'hairColour',
    label: 'Hair Colour',
    sectionTag: 'Services · Colour',
    aspectRatio: '4:3',
    description: 'Balayage, glossy colour toning, and dimensional highlights.',
    tab: 'services',
  },
];

const UPLOAD_GALLERY_CATEGORIES = GALLERY_CATEGORIES.filter(
  (c): c is GalleryRecord['category'] => c !== 'All'
);

function formatKb(bytes: number): string {
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

interface SlotCardProps {
  def: SlotDefinition;
  currentUrl: string | null;
  token: string;
  onManifestChange: (next: MediaManifest) => void;
  onUnauthorized: () => void;
  onToast: (msg: string, isError?: boolean) => void;
}

const SlotManagerCard: React.FC<SlotCardProps> = ({
  def,
  currentUrl,
  token,
  onManifestChange,
  onUnauthorized,
  onToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stagedPreview, setStagedPreview] = useState<OptimizedImageResult | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [showUrlForm, setShowUrlForm] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const optimized = await optimizeImageForCategory(file, def.aspectRatio);
      setStagedPreview(optimized);
      setShowUrlForm(false);
    } catch (err) {
      onToast(
        err instanceof Error ? err.message : 'Unable to process selected image.',
        true
      );
    }
  };

  const handleConfirmUpload = async () => {
    if (!stagedPreview) return;
    setIsBusy(true);
    try {
      const uploadRes = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ dataUrl: stagedPreview.dataUrl }),
      });
      if (uploadRes.status === 401) {
        onUnauthorized();
        return;
      }
      const uploadJson = (await uploadRes.json()) as { url?: string; error?: string };
      if (!uploadRes.ok || !uploadJson.url) {
        throw new Error(uploadJson.error || 'Image upload failed.');
      }

      const saveRes = await fetch(`/api/admin/media/slot/${def.slotKey}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ url: uploadJson.url }),
      });
      if (saveRes.status === 401) {
        onUnauthorized();
        return;
      }
      const savedManifest = (await saveRes.json()) as MediaManifest & { error?: string };
      if (!saveRes.ok) {
        throw new Error(savedManifest.error || 'Could not save category image.');
      }

      onManifestChange(savedManifest);
      setStagedPreview(null);
      onToast(`${def.label} updated successfully.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Upload failed.', true);
    } finally {
      setIsBusy(false);
    }
  };

  const handleApplyUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!isSafeMediaUrl(trimmed)) {
      onToast('Enter a valid https:// or /uploads/ image URL.', true);
      return;
    }
    setIsBusy(true);
    try {
      const res = await fetch(`/api/admin/media/slot/${def.slotKey}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ url: trimmed }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await res.json()) as MediaManifest & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to update URL.');
      onManifestChange(data);
      setUrlInput('');
      setShowUrlForm(false);
      onToast(`${def.label} URL updated.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Update failed.', true);
    } finally {
      setIsBusy(false);
    }
  };

  const handleRemove = async () => {
    setIsBusy(true);
    try {
      const res = await fetch(`/api/admin/media/slot/${def.slotKey}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await res.json()) as MediaManifest & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to remove image.');
      onManifestChange(data);
      setStagedPreview(null);
      onToast(`${def.label} image removed.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Remove failed.', true);
    } finally {
      setIsBusy(false);
    }
  };

  const handleResetDefault = async () => {
    setIsBusy(true);
    try {
      const res = await fetch(`/api/admin/media/slot/${def.slotKey}/reset`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      const data = (await res.json()) as MediaManifest & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to restore default.');
      onManifestChange(data);
      setStagedPreview(null);
      onToast(`${def.label} restored to Indian salon default.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Restore failed.', true);
    } finally {
      setIsBusy(false);
    }
  };

  const displaySrc = stagedPreview ? stagedPreview.dataUrl : currentUrl;

  return (
    <article className="border border-[#D4AF37]/30 bg-[#080808] flex flex-col">
      {/* Image Frame preserving category aspect ratio */}
      <div
        className={`relative w-full overflow-hidden border-b border-[#D4AF37]/25 bg-[#080808] ${
          def.aspectRatio === '16:9' ? 'aspect-video' : 'aspect-[4/3]'
        }`}
      >
        {displaySrc ? (
          <img
            src={displaySrc}
            alt={def.label}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.12),#080808_72%)]">
            <span className="font-serif text-lg text-[#D4AF37]">No Image Assigned</span>
            <span className="font-sans text-xs text-[#FFFFFF]/65 mt-1">
              Upload a JPG, PNG, or WEBP photo below
            </span>
          </div>
        )}

        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="px-2.5 py-1 bg-[#080808]/90 border border-[#D4AF37]/50 font-sans text-[10px] font-semibold tracking-[0.16em] uppercase text-[#D4AF37]">
            {def.aspectRatio}
          </span>
          {stagedPreview && (
            <span className="px-2.5 py-1 bg-[#D4AF37] font-sans text-[10px] font-semibold tracking-[0.14em] uppercase text-[#080808]">
              Preview Ready · {formatKb(stagedPreview.sizeBytes)}
            </span>
          )}
        </div>
      </div>

      {/* Controls & Info */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <p className="font-sans text-[10px] font-semibold tracking-[0.2em] uppercase text-[#D4AF37]">
            {def.sectionTag}
          </p>
          <h3 className="font-serif text-xl font-semibold text-[#FFFFFF] mt-1">
            {def.label}
          </h3>
          <p className="font-sans text-xs text-[#FFFFFF]/70 mt-1.5 leading-relaxed">
            {def.description}
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFilePick}
        />

        {stagedPreview ? (
          <div className="space-y-3 pt-3 border-t border-[#D4AF37]/25">
            <p className="font-sans text-xs text-[#D4AF37] flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>
                Preview ({stagedPreview.width}×{stagedPreview.height}px ·{' '}
                {formatKb(stagedPreview.sizeBytes)})
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isBusy}
                onClick={handleConfirmUpload}
                className="flex-1 min-h-[42px] px-4 py-2 gold-gradient-bg text-[#080808] font-sans text-xs font-semibold tracking-[0.1em] uppercase inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{isBusy ? 'Saving...' : 'Save Image'}</span>
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setStagedPreview(null)}
                className="min-h-[42px] px-4 py-2 border border-[#D4AF37]/40 text-[#FFFFFF] hover:border-[#D4AF37] hover:text-[#D4AF37] font-sans text-xs font-semibold tracking-[0.08em] uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Discard</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 pt-3 border-t border-[#D4AF37]/20">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 min-h-[42px] px-4 py-2 gold-gradient-bg text-[#080808] font-sans text-xs font-semibold tracking-[0.1em] uppercase inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{currentUrl ? 'Replace Image' : 'Upload Image'}</span>
              </button>

              <button
                type="button"
                disabled={isBusy}
                onClick={() => setShowUrlForm((v) => !v)}
                className="min-h-[42px] px-3 py-2 border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] font-sans text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer"
              >
                URL
              </button>

              {currentUrl && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handleRemove}
                  aria-label={`Remove ${def.label} image`}
                  title="Remove Image"
                  className="min-h-[42px] px-3 py-2 border border-[#D4AF37]/35 text-[#FFFFFF]/80 hover:border-[#D4AF37] hover:text-[#D4AF37] font-sans text-xs font-semibold uppercase inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                disabled={isBusy}
                onClick={handleResetDefault}
                aria-label={`Restore default ${def.label} image`}
                title="Restore Indian Default"
                className="min-h-[42px] px-3 py-2 border border-[#D4AF37]/35 text-[#FFFFFF]/80 hover:border-[#D4AF37] hover:text-[#D4AF37] font-sans text-xs font-semibold uppercase inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {showUrlForm && (
              <form onSubmit={handleApplyUrl} className="flex gap-2 pt-1">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://... or /uploads/..."
                  className="flex-1 min-h-[38px] px-3 bg-[#080808] border border-[#D4AF37]/40 text-xs text-[#FFFFFF] placeholder:text-[#FFFFFF]/40"
                />
                <button
                  type="submit"
                  disabled={isBusy}
                  className="px-3 min-h-[38px] border border-[#D4AF37] text-xs font-semibold uppercase text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  manifest,
  onManifestChange,
  onNavigateHome,
}) => {
  // Token kept strictly in React memory (never persisted to browser storage)
  const [token, setToken] = useState<string>('');
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    configured: boolean;
    viaEnv: boolean;
  }>({ loading: true, configured: true, viaEnv: false });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('featured');
  const [toast, setToast] = useState<{ text: string; isError: boolean } | null>(
    null
  );

  // Gallery creation state
  const newGalleryFileRef = useRef<HTMLInputElement>(null);
  const replaceGalleryFileRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [newGalleryTitle, setNewGalleryTitle] = useState('');
  const [newGalleryCategory, setNewGalleryCategory] =
    useState<GalleryRecord['category']>('Bridal Looks');
  const [newGalleryCaption, setNewGalleryCaption] = useState('');
  const [newGalleryPreview, setNewGalleryPreview] =
    useState<OptimizedImageResult | null>(null);
  const [galleryBusy, setGalleryBusy] = useState(false);
  const [stagedGalleryReplacements, setStagedGalleryReplacements] = useState<
    Record<string, OptimizedImageResult>
  >({});

  // Team creation & replacement state
  const newTeamFileRef = useRef<HTMLInputElement>(null);
  const replaceTeamFileRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamRole, setNewTeamRole] = useState('');
  const [newTeamPreview, setNewTeamPreview] = useState<OptimizedImageResult | null>(
    null
  );
  const [teamBusy, setTeamBusy] = useState(false);
  const [stagedTeamReplacements, setStagedTeamReplacements] = useState<
    Record<string, OptimizedImageResult>
  >({});

  const showToast = useCallback((text: string, isError = false) => {
    setToast({ text, isError });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const checkAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth/status', { cache: 'no-store' });
      const data = (await res.json()) as { configured: boolean; viaEnv: boolean };
      setAuthStatus({
        loading: false,
        configured: Boolean(data.configured),
        viaEnv: Boolean(data.viaEnv),
      });
    } catch {
      setAuthStatus({ loading: false, configured: true, viaEnv: false });
    }
  }, []);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  const handleUnauthorized = useCallback(() => {
    setToken('');
    setAuthError('Your admin session expired. Please sign in again.');
  }, []);

  const handleFirstRunSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passcodeInput.trim().length < 8) {
      setAuthError('Passcode must be at least 8 characters long.');
      return;
    }
    if (passcodeInput !== confirmPasscodeInput) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Could not configure admin passcode.');
        return;
      }
      setToken(data.token);
      setPasscodeInput('');
      setConfirmPasscodeInput('');
      setAuthStatus((prev) => ({ ...prev, configured: true }));
      showToast('Admin passcode set and signed in.');
    } catch {
      setAuthError('Connection error while saving passcode.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!passcodeInput.trim()) {
      setAuthError('Please enter your admin passcode.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Invalid admin passcode.');
        return;
      }
      setToken(data.token);
      setPasscodeInput('');
      showToast('Signed in to FEMILUXE Image Studio.');
    } catch {
      setAuthError('Connection error during sign in.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const uploadOptimizedDataUrl = async (dataUrl: string): Promise<string | null> => {
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ dataUrl }),
    });
    if (res.status === 401) {
      handleUnauthorized();
      return null;
    }
    const json = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !json.url) {
      throw new Error(json.error || 'Failed to upload image file.');
    }
    return json.url;
  };

  // Gallery handlers
  const handlePickNewGalleryFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const optimized = await optimizeImageForCategory(file, '4:3');
      setNewGalleryPreview(optimized);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Invalid image file.', true);
    }
  };

  const handleAddGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGalleryTitle.trim()) {
      showToast('Please enter a title for this gallery photo.', true);
      return;
    }
    if (!newGalleryPreview) {
      showToast('Please select an image to preview before saving.', true);
      return;
    }
    setGalleryBusy(true);
    try {
      const uploadedUrl = await uploadOptimizedDataUrl(newGalleryPreview.dataUrl);
      if (!uploadedUrl) return;
      const res = await fetch('/api/admin/gallery', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: newGalleryTitle.trim(),
          category: newGalleryCategory,
          caption: newGalleryCaption.trim(),
          imageUrl: uploadedUrl,
        }),
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = (await res.json()) as MediaManifest & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to add gallery item.');
      onManifestChange(data);
      setNewGalleryTitle('');
      setNewGalleryCaption('');
      setNewGalleryPreview(null);
      showToast('Added new photo to Beauty Gallery.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save.', true);
    } finally {
      setGalleryBusy(false);
    }
  };

  const handlePickGalleryReplacement = async (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const optimized = await optimizeImageForCategory(file, '4:3');
      setStagedGalleryReplacements((prev) => ({ ...prev, [id]: optimized }));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Invalid image file.', true);
    }
  };

  const handleConfirmGalleryReplacement = async (id: string) => {
    const staged = stagedGalleryReplacements[id];
    if (!staged) return;
    setGalleryBusy(true);
    try {
      const uploadedUrl = await uploadOptimizedDataUrl(staged.dataUrl);
      if (!uploadedUrl) return;
      const res = await fetch(`/api/admin/gallery/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ imageUrl: uploadedUrl }),
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = (await res.json()) as MediaManifest & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to replace gallery photo.');
      onManifestChange(data);
      setStagedGalleryReplacements((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      showToast('Gallery photo replaced.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Replace failed.', true);
    } finally {
      setGalleryBusy(false);
    }
  };

  const handleDeleteGalleryItem = async (id: string) => {
    setGalleryBusy(true);
    try {
      const res = await fetch(`/api/admin/gallery/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = (await res.json()) as MediaManifest & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to delete item.');
      onManifestChange(data);
      showToast('Gallery photo deleted.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', true);
    } finally {
      setGalleryBusy(false);
    }
  };

  // Team photo handlers
  const handlePickNewTeamFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const optimized = await optimizeImageForCategory(file, '4:3');
      setNewTeamPreview(optimized);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Invalid image file.', true);
    }
  };

  const handleAddTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim()) {
      showToast('Please enter a stylist name or team title.', true);
      return;
    }
    if (!newTeamPreview) {
      showToast('Please select a team photo to preview before saving.', true);
      return;
    }
    setTeamBusy(true);
    try {
      const uploadedUrl = await uploadOptimizedDataUrl(newTeamPreview.dataUrl);
      if (!uploadedUrl) return;
      const res = await fetch('/api/admin/team', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newTeamName.trim(),
          role: newTeamRole.trim() || 'Beauty Specialist',
          imageUrl: uploadedUrl,
        }),
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = (await res.json()) as MediaManifest & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to save team photo.');
      onManifestChange(data);
      setNewTeamName('');
      setNewTeamRole('');
      setNewTeamPreview(null);
      showToast('Team photo added.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed.', true);
    } finally {
      setTeamBusy(false);
    }
  };

  const handlePickTeamReplacement = async (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const optimized = await optimizeImageForCategory(file, '4:3');
      setStagedTeamReplacements((prev) => ({ ...prev, [id]: optimized }));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Invalid image file.', true);
    }
  };

  const handleConfirmTeamReplacement = async (id: string) => {
    const staged = stagedTeamReplacements[id];
    if (!staged) return;
    setTeamBusy(true);
    try {
      const uploadedUrl = await uploadOptimizedDataUrl(staged.dataUrl);
      if (!uploadedUrl) return;
      const res = await fetch(`/api/admin/team/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ imageUrl: uploadedUrl }),
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = (await res.json()) as MediaManifest & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to update team photo.');
      onManifestChange(data);
      setStagedTeamReplacements((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      showToast('Team photo updated.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed.', true);
    } finally {
      setTeamBusy(false);
    }
  };

  const handleDeleteTeamMember = async (id: string) => {
    setTeamBusy(true);
    try {
      const res = await fetch(`/api/admin/team/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = (await res.json()) as MediaManifest & { error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to delete team entry.');
      onManifestChange(data);
      showToast('Team photo removed.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', true);
    } finally {
      setTeamBusy(false);
    }
  };

  // Auth Gate Screen
  if (!token) {
    return (
      <div className="min-h-screen bg-[#080808] text-[#FFFFFF] flex flex-col">
        <header className="border-b border-[#D4AF37]/30 px-4 sm:px-8 py-5 flex items-center justify-between">
          <FemiluxeLogo />
          <button
            type="button"
            onClick={onNavigateHome}
            className="min-h-[42px] px-4 py-2 border border-[#D4AF37]/40 text-xs font-semibold tracking-[0.1em] uppercase text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Website</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-md border border-[#D4AF37]/40 bg-[#080808] p-7 sm:p-10">
            <div className="w-12 h-12 border border-[#D4AF37]/50 flex items-center justify-center text-[#D4AF37] mb-6">
              {authStatus.configured ? (
                <Lock className="w-5 h-5" />
              ) : (
                <ShieldCheck className="w-5 h-5" />
              )}
            </div>

            <p className="font-sans text-xs font-semibold tracking-[0.22em] uppercase text-[#D4AF37] mb-2">
              Owner Portal
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#FFFFFF] mb-3">
              {authStatus.loading
                ? 'Checking Portal Access...'
                : authStatus.configured
                ? 'Admin Image Studio'
                : 'Claim Owner Passcode'}
            </h1>
            <p className="font-sans text-xs sm:text-sm text-[#FFFFFF]/75 leading-relaxed mb-7">
              {authStatus.configured
                ? 'Sign in with your FEMILUXE owner passcode to upload, preview, replace, or remove salon photographs.'
                : 'Create a private owner passcode (minimum 8 characters) to lock and manage FEMILUXE website photography.'}
            </p>

            {!authStatus.loading && !authStatus.configured ? (
              <form onSubmit={handleFirstRunSetup} className="space-y-4">
                <div>
                  <label
                    htmlFor="setup-passcode"
                    className="block font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[#D4AF37] mb-2"
                  >
                    Create Passcode
                  </label>
                  <input
                    id="setup-passcode"
                    type="password"
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full min-h-[46px] px-4 bg-[#080808] border border-[#D4AF37]/40 text-sm text-[#FFFFFF] placeholder:text-[#FFFFFF]/40"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="confirm-passcode"
                    className="block font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[#D4AF37] mb-2"
                  >
                    Confirm Passcode
                  </label>
                  <input
                    id="confirm-passcode"
                    type="password"
                    value={confirmPasscodeInput}
                    onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                    placeholder="Re-enter passcode"
                    className="w-full min-h-[46px] px-4 bg-[#080808] border border-[#D4AF37]/40 text-sm text-[#FFFFFF] placeholder:text-[#FFFFFF]/40"
                    required
                  />
                </div>

                {authError && (
                  <p className="font-sans text-xs text-[#D4AF37] border border-[#D4AF37]/40 p-3">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full min-h-[48px] gold-gradient-bg text-[#080808] font-sans text-xs font-semibold tracking-[0.12em] uppercase disabled:opacity-50 cursor-pointer"
                >
                  {authSubmitting ? 'Securing Studio...' : 'Set Passcode & Enter'}
                </button>
              </form>
            ) : !authStatus.loading ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-passcode"
                    className="block font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[#D4AF37] mb-2"
                  >
                    Owner Passcode
                  </label>
                  <input
                    id="login-passcode"
                    type="password"
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    placeholder="Enter your admin passcode"
                    className="w-full min-h-[46px] px-4 bg-[#080808] border border-[#D4AF37]/40 text-sm text-[#FFFFFF] placeholder:text-[#FFFFFF]/40"
                    required
                  />
                </div>

                {authError && (
                  <p className="font-sans text-xs text-[#D4AF37] border border-[#D4AF37]/40 p-3">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full min-h-[48px] gold-gradient-bg text-[#080808] font-sans text-xs font-semibold tracking-[0.12em] uppercase disabled:opacity-50 cursor-pointer"
                >
                  {authSubmitting ? 'Verifying...' : 'Sign In to Dashboard'}
                </button>
              </form>
            ) : null}
          </div>
        </main>
      </div>
    );
  }

  const featuredSlots = SLOT_DEFINITIONS.filter((s) => s.tab === 'featured');
  const serviceSlots = SLOT_DEFINITIONS.filter((s) => s.tab === 'services');

  return (
    <div className="min-h-screen bg-[#080808] text-[#FFFFFF] flex flex-col">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-40 bg-[#080808]/95 backdrop-blur-md border-b border-[#D4AF37]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <FemiluxeLogo />
            <span className="hidden sm:inline-block px-3 py-1 border border-[#D4AF37]/40 font-sans text-[10px] font-semibold tracking-[0.2em] uppercase text-[#D4AF37]">
              Image Management
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onNavigateHome}
              className="min-h-[40px] px-4 py-2 border border-[#D4AF37]/50 text-xs font-semibold tracking-[0.08em] uppercase text-[#FFFFFF] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>View Website</span>
            </button>
            <button
              type="button"
              onClick={() => setToken('')}
              className="min-h-[40px] px-4 py-2 border border-[#D4AF37]/30 text-xs font-semibold tracking-[0.08em] uppercase text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 max-w-sm border border-[#D4AF37] bg-[#080808] px-5 py-3.5 shadow-2xl flex items-center justify-between gap-3"
        >
          <p className="font-sans text-xs font-medium text-[#FFFFFF]">
            {toast.text}
          </p>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-[#D4AF37] hover:text-[#FFFFFF] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        {/* Dashboard Heading */}
        <div className="mb-10 pb-8 border-b border-[#D4AF37]/25">
          <p className="font-sans text-xs font-semibold tracking-[0.22em] uppercase text-[#D4AF37] mb-2">
            Owner Image Studio · Private Route
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#FFFFFF]">
            Manage FEMILUXE Photography
          </h1>
          <p className="font-sans text-sm text-[#FFFFFF]/75 mt-2 max-w-3xl leading-relaxed">
            Upload JPG, JPEG, PNG, or WEBP photos directly from your computer or mobile
            gallery. Every image is aspect-ratio locked, optimized for fast loading, and
            previewed before publishing live.
          </p>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Image management categories"
          className="flex flex-wrap gap-2.5 mb-10"
        >
          {[
            { id: 'featured' as const, label: 'Hero, Banners & Studio (4)' },
            { id: 'services' as const, label: 'Service Categories (6)' },
            {
              id: 'gallery' as const,
              label: `Gallery (${manifest.gallery.length})`,
            },
            {
              id: 'team' as const,
              label: `Team Photos (${manifest.team.length})`,
            },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] px-5 py-2.5 text-xs font-semibold tracking-[0.1em] uppercase border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#D4AF37] border-[#D4AF37] text-[#080808]'
                    : 'bg-[#080808] border-[#D4AF37]/30 text-[#FFFFFF]/85 hover:border-[#D4AF37] hover:text-[#D4AF37]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Featured Slots (Homepage Hero, Promotional Banners, About Us, Salon Interior) */}
        {activeTab === 'featured' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {featuredSlots.map((def) => (
              <SlotManagerCard
                key={def.slotKey}
                def={def}
                currentUrl={manifest.slots[def.slotKey]}
                token={token}
                onManifestChange={onManifestChange}
                onUnauthorized={handleUnauthorized}
                onToast={showToast}
              />
            ))}
          </div>
        )}

        {/* Service Slots (Bridal Makeup, Party & HD Makeup, Hair Styling, Skin Care, Nail Art, Hair Colour) */}
        {activeTab === 'services' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {serviceSlots.map((def) => (
              <SlotManagerCard
                key={def.slotKey}
                def={def}
                currentUrl={manifest.slots[def.slotKey]}
                token={token}
                onManifestChange={onManifestChange}
                onUnauthorized={handleUnauthorized}
                onToast={showToast}
              />
            ))}
          </div>
        )}

        {/* Gallery Multi-Image Management */}
        {activeTab === 'gallery' && (
          <div className="space-y-12">
            {/* Add New Gallery Photo Form */}
            <section className="border border-[#D4AF37]/35 p-6 sm:p-8 bg-[#080808]">
              <h2 className="font-serif text-2xl font-semibold text-[#FFFFFF] mb-2">
                Add New Gallery Photograph
              </h2>
              <p className="font-sans text-xs text-[#FFFFFF]/70 mb-6">
                Select an image to inspect the 4:3 preview, add a caption, and publish to
                your Beauty Gallery.
              </p>

              <form
                onSubmit={handleAddGalleryItem}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              >
                <div className="lg:col-span-5">
                  <input
                    ref={newGalleryFileRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handlePickNewGalleryFile}
                  />
                  <div className="aspect-[4/3] w-full border border-[#D4AF37]/40 bg-[#080808] overflow-hidden relative flex items-center justify-center">
                    {newGalleryPreview ? (
                      <>
                        <img
                          src={newGalleryPreview.dataUrl}
                          alt="New gallery preview"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#D4AF37] text-[#080808] font-sans text-[10px] font-semibold uppercase tracking-[0.12em]">
                          Preview · {formatKb(newGalleryPreview.sizeBytes)}
                        </span>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => newGalleryFileRef.current?.click()}
                        className="flex flex-col items-center gap-3 p-6 text-center cursor-pointer group"
                      >
                        <ImagePlus className="w-8 h-8 text-[#D4AF37]" />
                        <span className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#D4AF37] group-hover:text-[#FFFFFF]">
                          Choose Photo (JPG, PNG, WEBP)
                        </span>
                      </button>
                    )}
                  </div>
                  {newGalleryPreview && (
                    <button
                      type="button"
                      onClick={() => newGalleryFileRef.current?.click()}
                      className="mt-3 w-full min-h-[40px] border border-[#D4AF37]/40 text-xs font-semibold uppercase tracking-[0.1em] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors cursor-pointer"
                    >
                      Choose Different Photo
                    </button>
                  )}
                </div>

                <div className="lg:col-span-7 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[#D4AF37] mb-2">
                        Photo Title *
                      </label>
                      <input
                        type="text"
                        value={newGalleryTitle}
                        onChange={(e) => setNewGalleryTitle(e.target.value)}
                        placeholder="e.g. Muhurtham Bridal Look"
                        className="w-full min-h-[44px] px-4 bg-[#080808] border border-[#D4AF37]/35 text-sm text-[#FFFFFF] placeholder:text-[#FFFFFF]/40"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[#D4AF37] mb-2">
                        Category *
                      </label>
                      <select
                        value={newGalleryCategory}
                        onChange={(e) =>
                          setNewGalleryCategory(
                            e.target.value as GalleryRecord['category']
                          )
                        }
                        className="w-full min-h-[44px] px-4 bg-[#080808] border border-[#D4AF37]/35 text-sm text-[#FFFFFF]"
                      >
                        {UPLOAD_GALLERY_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[#D4AF37] mb-2">
                      Caption
                    </label>
                    <textarea
                      rows={3}
                      value={newGalleryCaption}
                      onChange={(e) => setNewGalleryCaption(e.target.value)}
                      placeholder="Brief description shown when visitors enlarge this photo..."
                      className="w-full px-4 py-3 bg-[#080808] border border-[#D4AF37]/35 text-sm text-[#FFFFFF] placeholder:text-[#FFFFFF]/40 resize-y"
                    />
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={galleryBusy}
                      className="min-h-[46px] px-6 py-3 gold-gradient-bg text-[#080808] font-sans text-xs font-semibold tracking-[0.12em] uppercase inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>
                        {galleryBusy ? 'Uploading...' : 'Save to Gallery'}
                      </span>
                    </button>
                    {newGalleryPreview && (
                      <button
                        type="button"
                        onClick={() => setNewGalleryPreview(null)}
                        className="min-h-[46px] px-5 py-3 border border-[#D4AF37]/40 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] hover:border-[#D4AF37] hover:text-[#D4AF37] cursor-pointer"
                      >
                        Clear Preview
                      </button>
                    )}
                  </div>
                </div>
              </form>
            </section>

            {/* Existing Gallery Items */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {manifest.gallery.map((item) => {
                const staged = stagedGalleryReplacements[item.id];
                const displayUrl = staged ? staged.dataUrl : item.imageUrl;
                return (
                  <article
                    key={item.id}
                    className="border border-[#D4AF37]/25 bg-[#080808] flex flex-col"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#D4AF37]/20 relative bg-[#080808]">
                      {displayUrl ? (
                        <img
                          src={displayUrl}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-[#FFFFFF]/60">
                          No Image
                        </div>
                      )}
                      {staged && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#D4AF37] text-[#080808] font-sans text-[10px] font-semibold uppercase">
                          Preview · {formatKb(staged.sizeBytes)}
                        </span>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <p className="font-sans text-[10px] font-semibold tracking-[0.18em] uppercase text-[#D4AF37]">
                          {item.category}
                        </p>
                        <h3 className="font-serif text-lg font-semibold text-[#FFFFFF] mt-1">
                          {item.title}
                        </h3>
                        <p className="font-sans text-xs text-[#FFFFFF]/70 mt-1 line-clamp-2">
                          {item.caption}
                        </p>
                      </div>

                      <input
                        ref={(el) => {
                          replaceGalleryFileRefs.current[item.id] = el;
                        }}
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handlePickGalleryReplacement(item.id, e)}
                      />

                      {staged ? (
                        <div className="flex gap-2 pt-3 border-t border-[#D4AF37]/20">
                          <button
                            type="button"
                            disabled={galleryBusy}
                            onClick={() => handleConfirmGalleryReplacement(item.id)}
                            className="flex-1 min-h-[40px] px-3 gold-gradient-bg text-[#080808] font-sans text-xs font-semibold uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Save</span>
                          </button>
                          <button
                            type="button"
                            disabled={galleryBusy}
                            onClick={() =>
                              setStagedGalleryReplacements((prev) => {
                                const next = { ...prev };
                                delete next[item.id];
                                return next;
                              })
                            }
                            className="min-h-[40px] px-3 border border-[#D4AF37]/40 text-xs font-semibold uppercase text-[#FFFFFF] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2 pt-3 border-t border-[#D4AF37]/20">
                          <button
                            type="button"
                            disabled={galleryBusy}
                            onClick={() =>
                              replaceGalleryFileRefs.current[item.id]?.click()
                            }
                            className="flex-1 min-h-[40px] px-3 gold-gradient-bg text-[#080808] font-sans text-xs font-semibold uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>Replace</span>
                          </button>
                          <button
                            type="button"
                            disabled={galleryBusy}
                            onClick={() => handleDeleteGalleryItem(item.id)}
                            aria-label={`Delete ${item.title}`}
                            className="min-h-[40px] px-3 border border-[#D4AF37]/35 text-[#FFFFFF]/80 hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors inline-flex items-center gap-1 text-xs font-semibold uppercase cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* Team Photos Management */}
        {activeTab === 'team' && (
          <div className="space-y-12">
            <section className="border border-[#D4AF37]/35 p-6 sm:p-8 bg-[#080808]">
              <h2 className="font-serif text-2xl font-semibold text-[#FFFFFF] mb-2">
                Add Team Member or Studio Portrait
              </h2>
              <p className="font-sans text-xs text-[#FFFFFF]/70 mb-6">
                Team portraits appear inside your About Us showcase whenever one or more
                team photos are active.
              </p>

              <form
                onSubmit={handleAddTeamMember}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              >
                <div className="lg:col-span-5">
                  <input
                    ref={newTeamFileRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handlePickNewTeamFile}
                  />
                  <div className="aspect-[4/3] w-full border border-[#D4AF37]/40 bg-[#080808] overflow-hidden relative flex items-center justify-center">
                    {newTeamPreview ? (
                      <>
                        <img
                          src={newTeamPreview.dataUrl}
                          alt="Team photo preview"
                          className="w-full h-full object-cover object-top"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#D4AF37] text-[#080808] font-sans text-[10px] font-semibold uppercase">
                          Preview · {formatKb(newTeamPreview.sizeBytes)}
                        </span>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => newTeamFileRef.current?.click()}
                        className="flex flex-col items-center gap-3 p-6 text-center cursor-pointer group"
                      >
                        <ImagePlus className="w-8 h-8 text-[#D4AF37]" />
                        <span className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#D4AF37] group-hover:text-[#FFFFFF]">
                          Select Team Photo (JPG, PNG, WEBP)
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <label className="block font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[#D4AF37] mb-2">
                      Stylist Name or Team Title *
                    </label>
                    <input
                      type="text"
                      value={newTeamName}
                      onChange={(e) => setNewTeamName(e.target.value)}
                      placeholder="e.g. Swati · Senior Makeup & Hair Artist"
                      className="w-full min-h-[44px] px-4 bg-[#080808] border border-[#D4AF37]/35 text-sm text-[#FFFFFF] placeholder:text-[#FFFFFF]/40"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[#D4AF37] mb-2">
                      Role / Specialty
                    </label>
                    <input
                      type="text"
                      value={newTeamRole}
                      onChange={(e) => setNewTeamRole(e.target.value)}
                      placeholder="e.g. Bridal Artistry & Skin Care Specialist"
                      className="w-full min-h-[44px] px-4 bg-[#080808] border border-[#D4AF37]/35 text-sm text-[#FFFFFF] placeholder:text-[#FFFFFF]/40"
                    />
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={teamBusy}
                      className="min-h-[46px] px-6 py-3 gold-gradient-bg text-[#080808] font-sans text-xs font-semibold tracking-[0.12em] uppercase inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{teamBusy ? 'Saving...' : 'Add Team Photo'}</span>
                    </button>
                    {newTeamPreview && (
                      <button
                        type="button"
                        onClick={() => setNewTeamPreview(null)}
                        className="min-h-[46px] px-5 py-3 border border-[#D4AF37]/40 text-xs font-semibold uppercase text-[#FFFFFF] cursor-pointer"
                      >
                        Clear Preview
                      </button>
                    )}
                  </div>
                </div>
              </form>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {manifest.team.map((member: TeamRecord) => {
                const staged = stagedTeamReplacements[member.id];
                const displayUrl = staged ? staged.dataUrl : member.imageUrl;
                return (
                  <article
                    key={member.id}
                    className="border border-[#D4AF37]/25 bg-[#080808] flex flex-col"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden border-b border-[#D4AF37]/20 relative bg-[#080808]">
                      {displayUrl ? (
                        <img
                          src={displayUrl}
                          alt={member.name}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-[#FFFFFF]/60">
                          No Photo
                        </div>
                      )}
                      {staged && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#D4AF37] text-[#080808] font-sans text-[10px] font-semibold uppercase">
                          Preview · {formatKb(staged.sizeBytes)}
                        </span>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <h3 className="font-serif text-lg font-semibold text-[#FFFFFF]">
                          {member.name}
                        </h3>
                        <p className="font-sans text-xs text-[#D4AF37] mt-1">
                          {member.role}
                        </p>
                      </div>

                      <input
                        ref={(el) => {
                          replaceTeamFileRefs.current[member.id] = el;
                        }}
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handlePickTeamReplacement(member.id, e)}
                      />

                      {staged ? (
                        <div className="flex gap-2 pt-3 border-t border-[#D4AF37]/20">
                          <button
                            type="button"
                            disabled={teamBusy}
                            onClick={() => handleConfirmTeamReplacement(member.id)}
                            className="flex-1 min-h-[40px] px-3 gold-gradient-bg text-[#080808] font-sans text-xs font-semibold uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Save</span>
                          </button>
                          <button
                            type="button"
                            disabled={teamBusy}
                            onClick={() =>
                              setStagedTeamReplacements((prev) => {
                                const next = { ...prev };
                                delete next[member.id];
                                return next;
                              })
                            }
                            className="min-h-[40px] px-3 border border-[#D4AF37]/40 text-xs font-semibold uppercase text-[#FFFFFF] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2 pt-3 border-t border-[#D4AF37]/20">
                          <button
                            type="button"
                            disabled={teamBusy}
                            onClick={() =>
                              replaceTeamFileRefs.current[member.id]?.click()
                            }
                            className="flex-1 min-h-[40px] px-3 gold-gradient-bg text-[#080808] font-sans text-xs font-semibold uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>Replace</span>
                          </button>
                          <button
                            type="button"
                            disabled={teamBusy}
                            onClick={() => handleDeleteTeamMember(member.id)}
                            aria-label={`Delete ${member.name}`}
                            className="min-h-[40px] px-3 border border-[#D4AF37]/35 text-[#FFFFFF]/80 hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors inline-flex items-center gap-1 text-xs font-semibold uppercase cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
