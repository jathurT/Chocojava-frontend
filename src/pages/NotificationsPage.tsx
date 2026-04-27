import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Bell, Check, Trash2, Loader2, Mail } from 'lucide-react';
import { getMyNotifications, markNotificationRead, deleteNotification } from '@/api/notification.api';
import type { NotificationResponse } from '@/types/notification.types';

const PAGE_SIZE = 20;

const formatDate = (iso: string) => {
  try {
    const d = new Date(iso);
    return d.toLocaleString();
  } catch {
    return iso;
  }
};

export function NotificationsPage() {
  const [items, setItems] = useState<NotificationResponse[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [actingId, setActingId] = useState<number | null>(null);

  const fetch = useCallback(async (pageNo = 0) => {
    setIsLoading(true);
    try {
      const res = await getMyNotifications(pageNo, PAGE_SIZE);
      setItems(res.data.content);
      setPage(res.data.number);
      setTotalPages(res.data.totalPages);
      setUnreadCount(res.data.content.filter(n => !n.read).length);
    } catch {
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetch(0); }, [fetch]);

  const handleMarkRead = async (id: number) => {
    setActingId(id);
    try {
      await markNotificationRead(id);
      setItems(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      setUnreadCount(c => Math.max(0, c - 1));
    } finally {
      setActingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteNotification(id);
      setItems(prev => prev.filter(n => n.id !== id));
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Bell className="h-6 w-6" /> Notifications
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {unreadCount > 0 ? `${unreadCount} unread on this page` : 'All caught up'}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-gray-400" /></div>
      ) : items.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <Mail className="h-12 w-12 text-gray-300 mb-4" />
          <p className="text-gray-500">No notifications yet.</p>
        </Card>
      ) : (
        <Card className="divide-y divide-gray-100">
          {items.map(n => (
            <div key={n.id} className={`p-4 flex items-start gap-3 ${n.read ? 'opacity-70' : 'bg-blue-50/30'}`}>
              <div className={`shrink-0 mt-1 h-2 w-2 rounded-full ${n.read ? 'bg-gray-300' : 'bg-blue-500'}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-gray-900 truncate">{n.subject || '(no subject)'}</p>
                  <span className="text-[10px] uppercase font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{n.type}</span>
                  <span className={`text-[10px] uppercase font-medium px-2 py-0.5 rounded-full ${n.status === 'SENT' || n.status === 'DELIVERED' ? 'bg-green-100 text-green-700' : n.status === 'FAILED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {n.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">{n.message}</p>
                <p className="text-xs text-gray-400 mt-2">{formatDate(n.createdAt)}</p>
              </div>
              <div className="flex flex-col gap-2 shrink-0">
                {!n.read && (
                  <Button size="sm" variant="outline" onClick={() => handleMarkRead(n.id)} disabled={actingId === n.id}>
                    <Check className="h-3.5 w-3.5 mr-1" />Read
                  </Button>
                )}
                <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200" onClick={() => setDeleteId(n.id)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </Card>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button size="sm" variant="outline" disabled={page <= 0} onClick={() => fetch(page - 1)}>Previous</Button>
          <span className="text-sm text-gray-500 self-center px-2">Page {page + 1} of {totalPages}</span>
          <Button size="sm" variant="outline" disabled={page >= totalPages - 1} onClick={() => fetch(page + 1)}>Next</Button>
        </div>
      )}

      <Dialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Notification</DialogTitle>
            <DialogDescription>This will permanently remove the notification.</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteId && handleDelete(deleteId)}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
