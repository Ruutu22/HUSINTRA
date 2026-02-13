import { useState } from 'react';
import { useNotices } from '@/hooks/useStorage';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  BookOpen, 
  Plus, 
  Search, 
  Bell, 
  Info,
  AlertTriangle,
  Megaphone,
  Pin,
  Trash2,
  Calendar,
  User,
  Clock
} from 'lucide-react';
import { format } from 'date-fns';
import { fi } from 'date-fns/locale';

export function OhjeistuksetPage() {
  const { addNotice, deleteNotice, getActiveNotices } = useNotices();
  const { user, isJYL } = useAuth();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  // New notice form
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<'ilmoitus' | 'ohjeistus' | 'tiedote'>('tiedote');
  const [priority, setPriority] = useState<'low' | 'normal' | 'high' | 'urgent'>('normal');
  const [isPinned, setIsPinned] = useState(false);
  const [expiresDays, setExpiresDays] = useState('');

  const activeNotices = getActiveNotices(user?.role);

  const filteredNotices = activeNotices.filter(notice => {
    if (activeTab !== 'all' && notice.type !== activeTab) return false;
    if (searchQuery) {
      const searchLower = searchQuery.toLowerCase();
      return (
        notice.title.toLowerCase().includes(searchLower) ||
        notice.content.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  const handleCreate = () => {
    if (title.trim() && content.trim()) {
      const expiresAt = expiresDays ? new Date(Date.now() + parseInt(expiresDays) * 24 * 60 * 60 * 1000) : undefined;
      
      addNotice({
        title: title.trim(),
        content: content.trim(),
        type,
        priority,
        isPinned,
        createdBy: user?.name || 'Tuntematon',
        expiresAt,
        visibleToRoles: ['all'],
      });

      // Reset form
      setTitle('');
      setContent('');
      setType('tiedote');
      setPriority('normal');
      setIsPinned(false);
      setExpiresDays('');
      setIsCreateDialogOpen(false);
    }
  };

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'urgent': return 'bg-red-100 text-red-700 border-red-300';
      case 'high': return 'bg-orange-100 text-orange-700 border-orange-300';
      case 'normal': return 'bg-blue-100 text-blue-700 border-blue-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getTypeIcon = (t: string) => {
    switch (t) {
      case 'ilmoitus': return <Bell className="w-4 h-4" />;
      case 'ohjeistus': return <BookOpen className="w-4 h-4" />;
      case 'tiedote': return <Megaphone className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Ohjeistukset ja ilmoitukset</h2>
          <p className="text-gray-500">Tärkeät tiedotteet ja toimintaohjeet</p>
        </div>
        {isJYL && (
          <Button onClick={() => setIsCreateDialogOpen(true)} className="bg-gradient-to-r from-[#0066b3] to-[#00a8b3]">
            <Plus className="w-4 h-4 mr-2" />
            Uusi tiedote
          </Button>
        )}
      </div>

      {/* Search and filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Hae ohjeistuksista..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4 max-w-md">
          <TabsTrigger value="all">Kaikki</TabsTrigger>
          <TabsTrigger value="tiedote">Tiedotteet</TabsTrigger>
          <TabsTrigger value="ohjeistus">Ohjeistukset</TabsTrigger>
          <TabsTrigger value="ilmoitus">Ilmoitukset</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          {filteredNotices.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <BookOpen className="w-12 h-12 text-gray-300 mb-4" />
                <p className="text-gray-500 text-center">
                  {searchQuery ? 'Ei tuloksia haulle' : 'Ei ohjeistuksia'}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredNotices.map((notice) => (
                <Card key={notice.id} className={`overflow-hidden ${notice.isPinned ? 'border-amber-400 shadow-md' : ''}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className={getPriorityColor(notice.priority)}>
                            {getTypeIcon(notice.type)}
                            <span className="ml-1 capitalize">{notice.type}</span>
                          </Badge>
                          {notice.isPinned && (
                            <Badge variant="secondary" className="bg-amber-100 text-amber-700">
                              <Pin className="w-3 h-3 mr-1" />
                              Kiinnitetty
                            </Badge>
                          )}
                          {notice.priority === 'urgent' && (
                            <Badge variant="secondary" className="bg-red-100 text-red-700">
                              <AlertTriangle className="w-3 h-3 mr-1" />
                              Kiireellinen
                            </Badge>
                          )}
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">{notice.title}</h3>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {notice.createdBy}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {format(new Date(notice.createdAt), 'dd.MM.yyyy', { locale: fi })}
                          </span>
                          {notice.expiresAt && (
                            <span className="flex items-center gap-1 text-amber-600">
                              <Clock className="w-3 h-3" />
                              Vanhenee: {format(new Date(notice.expiresAt), 'dd.MM.yyyy', { locale: fi })}
                            </span>
                          )}
                        </div>
                      </div>
                      {isJYL && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteNotice(notice.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                      {notice.content}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Uusi tiedote</DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-4 py-4 pr-4">
              <div>
                <Label>Otsikko</Label>
                <Input 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Tiedotteen otsikko"
                />
              </div>
              <div>
                <Label>Tyyppi</Label>
                <Select value={type} onValueChange={(v: any) => setType(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tiedote">Tiedote</SelectItem>
                    <SelectItem value="ohjeistus">Ohjeistus</SelectItem>
                    <SelectItem value="ilmoitus">Ilmoitus</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tärkeys</Label>
                <Select value={priority} onValueChange={(v: any) => setPriority(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Matala</SelectItem>
                    <SelectItem value="normal">Normaali</SelectItem>
                    <SelectItem value="high">Korkea</SelectItem>
                    <SelectItem value="urgent">Kiireellinen</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Sisältö</Label>
                <Textarea 
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Kirjoita tiedotteen sisältö..."
                  rows={6}
                />
              </div>
              <div>
                <Label>Vanhenee (päivää, valinnainen)</Label>
                <Input 
                  type="number"
                  value={expiresDays}
                  onChange={(e) => setExpiresDays(e.target.value)}
                  placeholder="Esim. 30"
                />
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="checkbox"
                  id="pinned"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="rounded border-gray-300"
                />
                <Label htmlFor="pinned" className="cursor-pointer">Kiinnitä yläpuolelle</Label>
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Peruuta
            </Button>
            <Button 
              onClick={handleCreate}
              disabled={!title.trim() || !content.trim()}
              className="bg-gradient-to-r from-[#0066b3] to-[#00a8b3]"
            >
              Julkaise
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
