'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { User, MapPin, Heart, ShoppingBag, Bell, Star } from 'lucide-react';

type UserProfile = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  type: string;
  preferredLang: string;
  createdAt: string;
};

export default function AccountPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch('/api/account/profile');
      if (res.ok) setProfile(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  if (loading) return <div className="min-h-screen bg-muted py-12 text-center text-muted-foreground">Loading...</div>;
  if (!profile) return <div className="min-h-screen bg-muted py-12 text-center text-muted-foreground">Please log in</div>;

  return (
    <div className="min-h-screen bg-muted py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-foreground font-display mb-8">My Account</h1>

        <div className="bg-card rounded-lg border border-border p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-forest-100 rounded-full flex items-center justify-center">
              <User className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">{profile.name || 'No name set'}</h2>
              <p className="text-sm text-muted-foreground">{profile.email}</p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-muted-foreground">Phone</dt><dd className="text-foreground">{profile.phone || '—'}</dd></div>
            <div><dt className="text-muted-foreground">Account Type</dt><dd className="text-foreground">{profile.type}</dd></div>
            <div><dt className="text-muted-foreground">Language</dt><dd className="text-foreground">{profile.preferredLang === 'TA' ? 'Tamil' : 'English'}</dd></div>
            <div><dt className="text-muted-foreground">Member since</dt><dd className="text-foreground">{new Date(profile.createdAt).toLocaleDateString()}</dd></div>
          </dl>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Link href="/account/profile" className="flex items-center gap-3 bg-card rounded-lg border border-border p-5 hover:border-forest-300 transition-colors">
            <User className="h-5 w-5 text-primary" />
            <div>
              <div className="font-medium text-foreground">Edit Profile</div>
              <div className="text-xs text-muted-foreground">Name, phone, language</div>
            </div>
          </Link>
          <Link href="/account/addresses" className="flex items-center gap-3 bg-card rounded-lg border border-border p-5 hover:border-forest-300 transition-colors">
            <MapPin className="h-5 w-5 text-primary" />
            <div>
              <div className="font-medium text-foreground">Addresses</div>
              <div className="text-xs text-muted-foreground">Manage delivery addresses</div>
            </div>
          </Link>
          <Link href="/wishlist" className="flex items-center gap-3 bg-card rounded-lg border border-border p-5 hover:border-forest-300 transition-colors">
            <Heart className="h-5 w-5 text-primary" />
            <div>
              <div className="font-medium text-foreground">Wishlist</div>
              <div className="text-xs text-muted-foreground">Saved products</div>
            </div>
          </Link>
          <Link href="/account/notifications" className="flex items-center gap-3 bg-card rounded-lg border border-border p-5 hover:border-forest-300 transition-colors">
            <Bell className="h-5 w-5 text-primary" />
            <div>
              <div className="font-medium text-foreground">Notifications</div>
              <div className="text-xs text-muted-foreground">Order updates & alerts</div>
            </div>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-4">
          <Link href="/account/reviews" className="flex items-center gap-3 bg-card rounded-lg border border-border p-5 hover:border-forest-300 transition-colors">
            <Star className="h-5 w-5 text-primary" />
            <div>
              <div className="font-medium text-foreground">My Reviews</div>
              <div className="text-xs text-muted-foreground">View your product reviews</div>
            </div>
          </Link>
        </div>

        <div className="mt-6">
          <Link href="/orders" className="flex items-center gap-3 bg-card rounded-lg border border-border p-5 hover:border-forest-300 transition-colors">
            <ShoppingBag className="h-5 w-5 text-primary" />
            <div>
              <div className="font-medium text-foreground">My Orders</div>
              <div className="text-xs text-muted-foreground">View order history and tracking</div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
