'use client';

import { useState } from 'react';
import { LayoutDashboard, Search, Table2, TriangleAlert, Mail, MessageCircle, Settings, Zap } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { EmptyState } from '@/modules/vendor-mailer/components/EmptyState';
import { ModuleHeader } from '@/modules/vendor-mailer/components/ModuleHeader';
import { OverviewTab } from '@/modules/vendor-mailer/components/overview/OverviewTab';
import { SheetTable } from '@/modules/vendor-mailer/components/SheetTable';
import { StatusFilters } from '@/modules/vendor-mailer/components/StatusFilters';
import { SummaryCards } from '@/modules/vendor-mailer/components/SummaryCards';
import { DelayBucketCards } from '@/modules/vendor-mailer/components/DelayBucketCards';
import { PartnerHeatmap } from '@/modules/vendor-mailer/components/PartnerHeatmap';
import { VendorMailPanel } from '@/modules/vendor-mailer/components/VendorMailPanel';
import { TemplateEditor } from '@/modules/vendor-mailer/components/TemplateEditor';
import { ChatPanel } from '@/modules/vendor-mailer/components/ChatPanel';
import { DelayOverview } from '@/modules/vendor-mailer/components/overview/DelayOverview';
import { PartnerPerformance } from '@/modules/vendor-mailer/components/overview/PartnerPerformance';
import { FIELD_LABELS, type RequiredField } from '@/modules/vendor-mailer/lib/autoDetect';
import { useBookings } from '@/modules/vendor-mailer/hooks/useBookings';
import { useTemplates } from '@/modules/vendor-mailer/hooks/useTemplates';
import type { StatusFilter } from '@/modules/vendor-mailer/types/booking';
import type { DelayBucket } from '@/modules/vendor-mailer/types/booking';

type Tab = 'overview' | 'bookings' | 'mailer' | 'templates' | 'chat';

function DashboardSkeleton() {
  return (
    <div aria-hidden className="flex animate-pulse flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="surface h-[126px]" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="surface h-64 lg:col-span-5" />
        <div className="surface h-64 lg:col-span-7" />
      </div>
    </div>
  );
}

function MissingColumnsNotice({ fields }: { fields: RequiredField[] }) {
  if (fields.length === 0) return null;
  const names = fields.map((f) => FIELD_LABELS[f]).join(', ');
  return (
    <p role="status" className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-amber-800 dark:text-amber-200">
      <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>
        Couldn&apos;t find a column for: <strong>{names}</strong>. Affected statuses show as Unknown. Rename the
        column header (e.g. &quot;Delivery Status&quot;) and upload again — column mapping arrives in Phase 2.
      </span>
    </p>
  );
}

const PAGE = 'mx-auto flex w-full max-w-screen-2xl flex-col gap-6 px-4 py-8 md:px-8';

/** The Vendor Follow-up module: upload a booking sheet → dashboard + full bookings table. */
export function VendorMailerDashboard() {
  const b = useBookings();
  const { templates, update: updateTemplate, reset: resetTemplates } = useTemplates();
  const [tab, setTab] = useState<Tab>('overview');
  const [activeBucket, setActiveBucket] = useState<DelayBucket | null>(null);

  function showBookings(filter: StatusFilter) {
    b.setFilter(filter);
    setTab('bookings');
  }

  if (!b.fileName) {
    return (
      <div className={PAGE}>
        <EmptyState onFile={b.loadFile} parsingFileName={b.parsingFileName} error={b.error} />
        {b.isParsing && <DashboardSkeleton />}
      </div>
    );
  }

  // When a bucket card is selected, filter the bookings table
  const displayBookings = activeBucket
    ? b.bookings.filter((bk) => bk.isActionable && bk.delayBucket === activeBucket)
    : b.filteredBookings;

  return (
    <div className={PAGE}>
      <ModuleHeader
        fileName={b.fileName}
        rowCount={b.counts.total}
        sheetNames={b.sheetNames}
        activeSheet={b.activeSheet}
        parsingFileName={b.parsingFileName}
        onSheetChange={b.selectSheet}
        onFile={b.loadFile}
      />
      <MissingColumnsNotice fields={b.missingFields} />
      <SummaryCards counts={b.counts} activeFilter={tab === 'bookings' ? b.filter : null} onSelect={showBookings} />

      {/* Delay Bucket Cards - shown when there are actionable dockets */}
      {b.counts.actionable > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Zap className="size-4 text-primary" />
            <h2 className="text-sm font-semibold">
              Actionable Dockets: {b.counts.actionable.toLocaleString('en-IN')}
            </h2>
            <span className="text-xs text-muted-foreground">
              (Delay buckets based on Estimated Delivery Date)
            </span>
          </div>
          <DelayBucketCards
            counts={b.counts}
            activeBucket={activeBucket}
            onSelect={(bucket) => {
              setActiveBucket(bucket);
              if (bucket) {
                b.setFilter('actionable');
                setTab('bookings');
              }
            }}
          />
        </div>
      )}

      <Tabs value={tab} onValueChange={(v) => { setTab(v as Tab); setActiveBucket(null); }} className="gap-5">
        <TabsList variant="line" className="h-10 w-full justify-start border-b">
          <TabsTrigger value="overview" className="flex-none px-3">
            <LayoutDashboard aria-hidden /> Overview
          </TabsTrigger>
          <TabsTrigger value="bookings" className="flex-none px-3">
            <Table2 aria-hidden /> Bookings
            <span className="rounded-full bg-muted px-1.5 text-xs tabular-nums">{b.counts.total.toLocaleString('en-IN')}</span>
          </TabsTrigger>
          <TabsTrigger value="mailer" className="flex-none px-3">
            <Mail aria-hidden /> Vendor Mailer
            {b.counts.actionable > 0 && (
              <span className="rounded-full bg-red-500/10 px-1.5 text-xs tabular-nums text-red-600">
                {b.counts.actionable - b.counts.bucketCounts.today}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="templates" className="flex-none px-3">
            <Settings aria-hidden /> Templates
          </TabsTrigger>
          <TabsTrigger value="chat" className="flex-none px-3">
            <MessageCircle aria-hidden /> Chat
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="flex flex-col gap-6">
            <OverviewTab data={b} onReviewFollowUps={() => showBookings('both')} />
            {b.counts.actionable > 0 && (
              <>
                <DelayOverview counts={b.counts} />
                <PartnerHeatmap counts={b.counts} />
                <PartnerPerformance actionable={b.actionableBookings} />
              </>
            )}
          </div>
        </TabsContent>

        <TabsContent value="bookings" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <StatusFilters counts={b.counts} activeFilter={b.filter} onSelect={b.setFilter} />
            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <Input
                type="search"
                aria-label="Search all columns"
                placeholder="Search booking, vendor, city…"
                value={b.search}
                onChange={(e) => b.setSearch(e.target.value)}
                className="h-9 bg-card pl-9"
              />
            </div>
          </div>
          {/* key resets sorting/paging when the file or sheet changes */}
          <SheetTable key={`${b.fileName}:${b.activeSheet}:${activeBucket}`} bookings={displayBookings} headers={b.headers} search={b.search} />
        </TabsContent>

        <TabsContent value="mailer" className="flex flex-col gap-4">
          <VendorMailPanel bookings={b.bookings} templates={templates} />
        </TabsContent>

        <TabsContent value="templates" className="flex flex-col gap-4">
          <TemplateEditor templates={templates} onUpdate={updateTemplate} onReset={resetTemplates} />
        </TabsContent>

        <TabsContent value="chat" className="min-h-[500px]">
          <div className="surface rounded-xl border h-[600px]">
            <ChatPanel bookings={b.bookings} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
