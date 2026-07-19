'use client';

import { useState, use } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, Phone, MapPin, Clock, MessageCircle } from 'lucide-react';

interface ContactPageProps {
  params: Promise<{ locale: string }>;
}

export default function ContactPage({ params }: ContactPageProps) {
  const { locale } = use(params);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const content = {
    en: {
      title: 'Contact Us',
      subtitle: 'Have a question? We would love to hear from you.',
      name: 'Your Name',
      email: 'Email Address',
      subject: 'Subject',
      message: 'Message',
      send: 'Send Message',
      sending: 'Sending...',
      success: 'Thank you! Your message has been sent. We will get back to you shortly.',
      info: 'Get in Touch',
      address: 'Address',
      addressValue: 'Chennai, Tamil Nadu, India',
      phone: 'Phone',
      phoneValue: '+91 93458 34524',
      emailLabel: 'Email',
      emailValue: 'srimaccafes@gmail.com',
      hours: 'Business Hours',
      hoursValue: 'Mon - Sat, 9:00 AM - 6:00 PM IST',
      mapTitle: 'Our Location',
    },
    ta: {
      title: 'எங்களைத் தொடர்பு கொள்ளுங்கள்',
      subtitle: 'உங்களுக்கு ஏதேனும் கேள்வி உள்ளதா? உங்களிடமிருந்து கேட்க விரும்புகிறோம்.',
      name: 'உங்கள் பெயர்',
      email: 'மின்னஞ்சல் முகவரி',
      subject: 'தலைப்பு',
      message: 'செய்தி',
      send: 'செய்தியை அனுப்பு',
      sending: 'அனுப்புகிறது...',
      success: 'நன்றி! உங்கள் செய்தி அனுப்பப்பட்டது. விரைவில் உங்களுக்குப் பதிலளிப்போம்.',
      info: 'தொடர்பு கொள்ளுங்கள்',
      address: 'முகவரி',
      addressValue: 'சென்னை, தமிழ்நாடு, இந்தியா',
      phone: 'தொலைபேசி',
      phoneValue: '+91 93458 34524',
      emailLabel: 'மின்னஞ்சல்',
      emailValue: 'srimaccafes@gmail.com',
      hours: 'வணிக நேரம்',
      hoursValue: 'திங்கள் - சனி, காலை 9:00 - மாலை 6:00 IST',
      mapTitle: 'எங்கள் இருப்பிடம்',
    },
  };

  const t = content[locale as 'en' | 'ta'] || content.en;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message, locale }),
      });
      setSubmitted(true);
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-muted">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground font-display tracking-tight mb-2">
            {t.title}
          </h1>
          <p className="text-muted-foreground text-lg">{t.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Form */}
          <div className="lg:col-span-2">
            <Card className="border-border">
              <CardContent className="p-6 md:p-8">
                {submitted ? (
                  <div className="text-center py-16">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
                      <span className="text-3xl">✓</span>
                    </div>
                    <p className="text-green-700 text-lg font-medium">{t.success}</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-name" className="block text-sm font-medium text-foreground mb-1.5">
                          {t.name}
                        </label>
                        <Input
                          id="contact-name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          placeholder="John Doe"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-email" className="block text-sm font-medium text-foreground mb-1.5">
                          {t.email}
                        </label>
                        <Input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          placeholder="john@example.com"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="contact-subject" className="block text-sm font-medium text-foreground mb-1.5">
                        {t.subject}
                      </label>
                      <Input
                        id="contact-subject"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-message" className="block text-sm font-medium text-foreground mb-1.5">
                        {t.message}
                      </label>
                      <textarea
                        id="contact-message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        required
                        rows={5}
                        className="w-full px-3 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent resize-none"
                      />
                    </div>
                    <Button type="submit" disabled={submitting} size="lg" className="w-full sm:w-auto">
                      {submitting ? t.sending : t.send}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Contact Info */}
          <div className="space-y-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-lg">{t.info}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{t.address}</p>
                    <p className="text-sm text-muted-foreground">{t.addressValue}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{t.phone}</p>
                    <a href="tel:+919345834524" className="text-sm text-primary hover:underline">{t.phoneValue}</a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MessageCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">WhatsApp</p>
                    <a href="https://wa.me/919345834524" target="_blank" rel="noopener noreferrer" className="text-sm text-green-600 hover:underline">{t.phoneValue}</a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{t.emailLabel}</p>
                    <p className="text-sm text-muted-foreground">{t.emailValue}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{t.hours}</p>
                    <p className="text-sm text-muted-foreground">{t.hoursValue}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-pink-600 mt-0.5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
                  <div>
                    <p className="text-sm font-medium text-foreground">Instagram</p>
                    <a href="https://instagram.com/srimaccafes" target="_blank" rel="noopener noreferrer" className="text-sm text-pink-600 hover:underline">@srimaccafes</a>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Google Map Embed */}
            <Card className="border-border overflow-hidden">
              <CardContent className="p-0">
                <div className="aspect-video bg-muted relative">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d248849.8865390925!2d80.0689237!3d13.0475256!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a5265ea4f7d3361%2C0x6e61a70b65732a9e!2sChennai%2C%20Tamil%20Nadu!5e0!3m2!1sen!2sin!4v1700000000000"
                    width="100%"
                    height="100%"
                    style={{ border: 0, minHeight: '250px' }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title={t.mapTitle}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
