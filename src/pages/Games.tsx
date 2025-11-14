import React, { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useData } from '@/contexts/DataContext';
import { Game } from '@/types/product';
import { Search, ShoppingCart, Gamepad2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import GameLoader from '@/components/GameLoader';
import { listCategories, listGames } from '../api/api';

// shadcn dialog + select
import {
  Dialog,
  DialogContent,
  DialogFooter
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from '@/components/ui/select';

type AnyCategory = { id: string | number; name: string };

const INTERACTIVE_SLOTS = [
  '10:30 AM – 11:45 AM',
  '11:45 AM – 1:00 PM',
  '1:00 PM – 2:15 PM',
  '2:15 PM – 3:30 PM',
  '3:30 PM – 4:45 PM',
  '4:45 PM – 6:00 PM',
  '6:00 PM – 7:15 PM',
  '7:15 PM – 8:30 PM',
  '8:30 PM – 9:45 PM',
];

const NEON_SPLATTER_SLOTS = [
  '10:30 AM – 11:15 AM',
  '11:15 AM – 12:00 PM',
  '12:00 PM – 12:45 PM',
  '12:45 PM – 1:30 PM',
  '1:30 PM – 2:15 PM',
  '2:15 PM – 3:00 PM',
  '3:00 PM – 3:45 PM',
  '3:45 PM – 4:30 PM',
  '4:30 PM – 5:15 PM',
  '5:15 PM – 6:00 PM',
  '6:00 PM – 6:45 PM',
  '6:45 PM – 7:30 PM',
  '7:30 PM – 8:15 PM',
  '8:15 PM – 9:00 PM',
  '9:00 PM – 9:45 PM',
];

// --- helpers
const isInteractiveGame = (game: any): boolean => {
  if (game?.type && String(game.type).toLowerCase() === 'interactive') return true;
  if (game?.isInteractive === true) return true;
  const cat = String(game?.category?.name || '').toLowerCase();
  return cat.includes('interactive');
};

const isNeonSplatterGame = (game: any): boolean => {
  const cat = String(game?.category?.name || '').toLowerCase();
  const title = String(game?.title || '').toLowerCase();
  return cat.includes('neon splatter zone') || title.includes('neon splatter zone');
};

const Games = () => {
  const [loading, setLoading] = useState(true);
  const { addToCart } = useData();
  const { toast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [categories1, setcategories] = useState<AnyCategory[]>([]);
  const [gamess, setGames] = useState<Game[]>([]);
  const [wongamess, setwonGames] = useState<Game[]>([]);
  const [anualgamess, setanualGames] = useState<Game[]>([]);

  // slot modal state
  const [slotDialogOpen, setSlotDialogOpen] = useState(false);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [slotTime, setSlotTime] = useState<string>('');

  // fallback 30-min slots
  const openHour = 10;
  const closeHour = 20;
  const halfHourSlots = useMemo(() => {
    const s: string[] = [];
    for (let h = openHour; h <= closeHour; h++) {
      for (const m of [0, 30]) {
        if (h === closeHour && m > 0) continue;
        const hh = String(h).padStart(2, '0');
        const mm = String(m).padStart(2, '0');
        s.push(`${hh}:${mm}`);
      }
    }
    return s;
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await listCategories();
      setcategories(res?.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch categories', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchGames = async () => {
    try {
      const res = await listGames();
      console.log("All Games",res);
      setGames(res?.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch games', err);
    } finally {
      setLoading(false);
    }
  };

   const fetchwonGames = async (genre) => {
    try {
      const res = await listGames(undefined, genre);
      console.log("Won Packages Games",res);
      setwonGames(res?.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch games', err);
    } finally {
      setLoading(false);
    }
  };

   const fetchannualGames = async (genre) => {
    try {
      const res = await listGames(undefined, genre);
      console.log("Annual Packages Games",res);
      setanualGames(res?.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch games', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchwonGames('Won Package')
    fetchannualGames('Annual Package')
    fetchGames();
  }, []);

  if (loading) return <GameLoader />;

  const gameCategories = categories1;

  const getFilteredGames = (categoryId?: string) => {
    return gamess.filter((game) => {
      const matchesSearch =
        (game.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (game.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (game.genre || '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory = !categoryId || String(game.categories_id) === String(categoryId);
      return matchesSearch && matchesCategory;
    });
  };

    const getFilteredwonpackageGames = (categoryId?: string) => {
    return wongamess.filter((game) => {
      const matchesSearch =
        (game.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (game.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (game.genre || '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory = !categoryId || String(game.categories_id) === String(categoryId);
      return matchesSearch && matchesCategory;
    });
  };


   const getFilteredannulpackageGames = (categoryId?: string) => {
    return anualgamess.filter((game) => {
      const matchesSearch =
        (game.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (game.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (game.genre || '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory = !categoryId || String(game.categories_id) === String(categoryId);
      return matchesSearch && matchesCategory;
    });
  };

  const handleOpenSlotDialog = (game: Game) => {
    setSelectedGame(game);
    setSlotTime('');
    setSlotDialogOpen(true);
  };

  const handleConfirmAdd = () => {
    if (!selectedGame || !slotTime) return;

     const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const slotDate = `${yyyy}-${mm}-${dd}`;


    addToCart({
      gameId: selectedGame.id,
      name: selectedGame.title,
      price: selectedGame.price,
      quantity: 1,
      type: 'game',
      slot: {
        date: slotDate,
        time: slotTime,
      },
    });

    toast({
      title: 'Added to cart',
      description: `${selectedGame.title} scheduled at ${slotTime}`,
    });

    setSlotDialogOpen(false);
    setSelectedGame(null);
  };

  const effectiveTimeOptions = (game: Game | null) => {
    if (!game) return [];
    if (isNeonSplatterGame(game)) return NEON_SPLATTER_SLOTS;
    if (isInteractiveGame(game)) return INTERACTIVE_SLOTS;
    return halfHourSlots;
  };

  const timeOptions = effectiveTimeOptions(selectedGame);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-gaming font-bold glow-text">GAMES</h1>
        <p className="text-sm sm:text-base text-muted-foreground font-tech">Browse and purchase games from our collection</p>
      </div>

      {/* Search */}
      <div className="relative w-full sm:max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input
          placeholder="Search games..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Category Tabs */}
      <Tabs defaultValue="all" className="w-full">
        <div className="w-full overflow-x-auto">
          <TabsList className="flex w-full min-w-max bg-gradient-cyber border border-primary/20 p-1 gap-1">
            <TabsTrigger value="all" className="font-tech font-semibold text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-3 py-2 min-w-fit whitespace-nowrap">
              ALL GAMES 
            </TabsTrigger>
              <TabsTrigger value="Won_Packages" className="font-tech font-semibold text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-3 py-2 min-w-fit whitespace-nowrap">
              Won Packages 
            </TabsTrigger>

              <TabsTrigger value="Annual_Packages" className="font-tech font-semibold text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-3 py-2 min-w-fit whitespace-nowrap">
              Annual Packages 
            </TabsTrigger>
            
            {gameCategories.map((category: AnyCategory) => (
              <TabsTrigger key={category.id} value={String(category.id)} className="font-tech font-semibold text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-3 py-2 min-w-fit whitespace-nowrap">
                {String(category.name).replace(' Games', '').toUpperCase()}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="all" className="mt-4 sm:mt-6">
          {(() => {
            const allGames = getFilteredGames();
            return allGames.length > 0 ? renderGamesGrid(allGames, handleOpenSlotDialog) : <EmptyState />;
          })()}
        </TabsContent>

          <TabsContent value="Won_Packages" className="mt-4 sm:mt-6">
          {(() => {
            const allGames = getFilteredwonpackageGames();
            return allGames.length > 0 ? renderGamesGrid(allGames, handleOpenSlotDialog) : <EmptyState />;
          })()}
        </TabsContent>

         <TabsContent value="Annual_Packages" className="mt-4 sm:mt-6">
          {(() => {
            const allGames = getFilteredannulpackageGames();
            return allGames.length > 0 ? renderGamesGrid(allGames, handleOpenSlotDialog) : <EmptyState />;
          })()}
        </TabsContent>

        {gameCategories.map((category: AnyCategory) => (
          <TabsContent key={category.id} value={String(category.id)} className="mt-4 sm:mt-6">
            {(() => {
              const categoryGames = getFilteredGames(String(category.id));
              return categoryGames.length > 0 ? renderGamesGrid(categoryGames, handleOpenSlotDialog) : <EmptyState />;
            })()}
          </TabsContent>
        ))}
      </Tabs>

      {/* Time Slot Dialog */}
      <Dialog open={slotDialogOpen} onOpenChange={setSlotDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <div className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="slot-time">Time</Label>
              <Select value={slotTime} onValueChange={setSlotTime}>
                <SelectTrigger id="slot-time">
                  <SelectValue placeholder="Choose a time" />
                </SelectTrigger>
                <SelectContent>
                  {timeOptions.map(opt => (
                    <SelectItem key={opt} value={opt}>
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="secondary" onClick={() => setSlotDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleConfirmAdd} disabled={!slotTime}>Confirm & Add</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Reusable renderer
const renderGamesGrid_old = (games: Game[], handleOpen: (game: Game) => void) => (
  <div className="grid gap-3 sm:gap-4 lg:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {games.map(game => (
      <Card key={game.id} className="flex flex-col bg-gradient-cyber border-primary/20 hover:border-primary/40 transition-colors">
        <CardHeader className="pb-3 sm:pb-4 p-3 sm:p-6">
          <div className="aspect-square bg-muted rounded-lg flex items-center justify-center mb-3 sm:mb-4 bg-gradient-gaming/10">
            <Gamepad2 className="w-8 h-8 sm:w-12 sm:h-12 text-primary" />
          </div>
          <CardTitle className="text-base sm:text-lg font-gaming glow-text line-clamp-2">{game.title}</CardTitle>
          <CardDescription className="text-xs sm:text-sm font-tech line-clamp-3">{game.description}</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col justify-between p-3 sm:p-6 pt-0">
          <div className="space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-lg sm:text-2xl font-bold font-gaming text-primary">₹{Number(game.price || 0).toFixed(2)}</span>
              <Badge variant="secondary" className="text-xs">{game?.category?.name || 'Unknown'}</Badge>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs sm:text-sm text-muted-foreground font-tech">Genre:</span>
              <Badge variant="outline" className="text-xs">{game.genre}</Badge>
            </div>
          </div>
          <Button className="w-full mt-3 sm:mt-4 font-tech" onClick={() => handleOpen(game)}>
            <ShoppingCart className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
            <span className="text-xs sm:text-sm">Add to Cart</span>
          </Button>
        </CardContent>
      </Card>
    ))}
  </div>
);

const renderGamesGrid = (games: Game[], handleOpen: (game: Game) => void) => (
  <div className="grid gap-2 sm:gap-3 lg:gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
    {games.map(game => (
      <Card 
        key={game.id} 
        className="flex flex-col border border-border hover:border-primary/40 transition-colors bg-card"
      >
        <CardHeader className="p-3">
          <div className="flex items-center justify-center mb-2">
            <Gamepad2 className="w-6 h-6 text-primary" />
          </div>
          <CardTitle className="text-sm font-semibold line-clamp-1">{game.title}</CardTitle>
          <CardDescription className="text-xs line-clamp-2 text-muted-foreground">{game.description}</CardDescription>
        </CardHeader>

        <CardContent className="p-3 flex flex-col justify-between flex-1">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-primary">₹{Number(game.price || 0).toFixed(2)}</span>
              <Badge variant="secondary" className="text-[10px]">{game?.category?.name || 'Unknown'}</Badge>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-muted-foreground">Genre:</span>
              <Badge variant="outline" className="text-[10px]">{game.genre}</Badge>
            </div>
          </div>

          <Button size="sm" className="w-full mt-2 text-xs" onClick={() => handleOpen(game)}>
            <ShoppingCart className="w-3 h-3 mr-1" /> Add
          </Button>
        </CardContent>
      </Card>
    ))}
  </div>
);


const EmptyState = () => (
  <Card>
    <CardContent className="text-center py-8">
      <Gamepad2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
      <h3 className="text-lg font-semibold mb-2">No games found</h3>
      <p className="text-muted-foreground">Try adjusting your search criteria.</p>
    </CardContent>
  </Card>
);

export default Games;
