import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Edit2, Trash2, Clock, Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Game {
  id: string;
  name: string;
  category: string;
  version: string;
  minPlayTime: number;
  status: 'active' | 'inactive';
}

interface Category {
  id: string;
  name: string;
  description: string;
  gameCount: number;
}

export function GameManager() {
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([
    { id: '1', name: 'Action', description: 'Fast-paced action games', gameCount: 8 },
    { id: '2', name: 'Puzzle', description: 'Mind-bending puzzle challenges', gameCount: 6 },
    { id: '3', name: 'Strategy', description: 'Strategic thinking games', gameCount: 10 }
  ]);

  const [games, setGames] = useState<Game[]>([
    { id: '1', name: 'Space Shooter Pro', category: 'Action', version: 'v2.1', minPlayTime: 25, status: 'active' },
    { id: '2', name: 'Mind Maze', category: 'Puzzle', version: 'v1.5', minPlayTime: 30, status: 'active' },
    { id: '3', name: 'Empire Builder', category: 'Strategy', version: 'v3.0', minPlayTime: 45, status: 'inactive' }
  ]);

  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [newGame, setNewGame] = useState({
    name: '',
    category: '',
    version: '',
    minPlayTime: 20
  });

  const addCategory = () => {
    if (newCategory.name) {
      const category: Category = {
        id: Date.now().toString(),
        name: newCategory.name,
        description: newCategory.description,
        gameCount: 0
      };
      setCategories([...categories, category]);
      setNewCategory({ name: '', description: '' });
      toast({
        title: "Category Added! 🎯",
        description: `${newCategory.name} category has been created successfully.`
      });
    }
  };

  const addGame = () => {
    if (newGame.name && newGame.category && newGame.version && newGame.minPlayTime >= 20) {
      const game: Game = {
        id: Date.now().toString(),
        name: newGame.name,
        category: newGame.category,
        version: newGame.version,
        minPlayTime: newGame.minPlayTime,
        status: 'active'
      };
      setGames([...games, game]);
      setNewGame({ name: '', category: '', version: '', minPlayTime: 20 });
      toast({
        title: "Game Added! 🎮",
        description: `${newGame.name} has been added to the platform.`
      });
    }
  };

  const deleteGame = (id: string) => {
    setGames(games.filter(game => game.id !== id));
    toast({
      title: "Game Removed",
      description: "Game has been removed from the platform."
    });
  };

  return (
    <div className="space-y-6">
      {/* Categories Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-primary">Game Categories</h3>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="glow" size="sm" className="gap-2">
                <Plus className="w-4 h-4" />
                Add Category
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle>Add New Category</DialogTitle>
                <DialogDescription>
                  Create a new game category to organize your games.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="categoryName">Category Name</Label>
                  <Input
                    id="categoryName"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                    placeholder="e.g., Action, Puzzle, Strategy"
                  />
                </div>
                <div>
                  <Label htmlFor="categoryDescription">Description</Label>
                  <Input
                    id="categoryDescription"
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                    placeholder="Brief description of the category"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="gaming" onClick={addCategory}>
                  Create Category
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {categories.map((category) => (
            <Card key={category.id} className="card-gaming">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center justify-between">
                  {category.name}
                  <Badge variant="secondary" className="text-xs">
                    {category.gameCount} games
                  </Badge>
                </CardTitle>
                <CardDescription className="text-sm">
                  {category.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>

      {/* Games Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-primary">Games Management</h3>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="gaming" size="sm" className="gap-2">
                <Plus className="w-4 h-4" />
                Add Game
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle>Add New Game</DialogTitle>
                <DialogDescription>
                  Add a new game to your platform. Minimum play time is 20 minutes.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="gameName">Game Name</Label>
                  <Input
                    id="gameName"
                    value={newGame.name}
                    onChange={(e) => setNewGame({ ...newGame, name: e.target.value })}
                    placeholder="Enter game name"
                  />
                </div>
                <div>
                  <Label htmlFor="gameCategory">Category</Label>
                  <Select value={newGame.category} onValueChange={(value) => setNewGame({ ...newGame, category: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.name}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="gameVersion">Version</Label>
                  <Input
                    id="gameVersion"
                    value={newGame.version}
                    onChange={(e) => setNewGame({ ...newGame, version: e.target.value })}
                    placeholder="e.g., v1.0, v2.1"
                  />
                </div>
                <div>
                  <Label htmlFor="playTime">Minimum Play Time (minutes)</Label>
                  <Input
                    id="playTime"
                    type="number"
                    min="20"
                    value={newGame.minPlayTime}
                    onChange={(e) => setNewGame({ ...newGame, minPlayTime: parseInt(e.target.value) || 20 })}
                    placeholder="Minimum 20 minutes"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="gaming" onClick={addGame}>
                  Add Game
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-3">
          {games.map((game) => (
            <Card key={game.id} className="card-gaming">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h4 className="font-medium">{game.name}</h4>
                      <Badge variant="outline" className="text-xs">
                        {game.version}
                      </Badge>
                      <Badge 
                        variant={game.status === 'active' ? 'default' : 'secondary'}
                        className={game.status === 'active' ? 'bg-green-500/20 text-green-400 border-green-500/30' : ''}
                      >
                        {game.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Star className="w-3 h-3" />
                        {game.category}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {game.minPlayTime} min
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm">
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => deleteGame(game.id)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}