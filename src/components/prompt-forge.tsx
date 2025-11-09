"use client";
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Sparkles, Copy, Save, Check, Wand2, Image as ImageIcon, SearchCheck, Video } from 'lucide-react';
import { generatePromptFromKeywords } from '@/ai/flows/generate-prompt-from-keywords';
import { generateImageFromPrompt } from '@/ai/flows/generate-image-from-prompt';
import { generateVideoFromPrompt } from '@/ai/flows/generate-video-from-prompt';
import { analyzePrompt, type AnalyzePromptOutput } from '@/ai/flows/analyze-prompt';
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type Prompt = string;

const PromptForgeClient = () => {
    const [keywords, setKeywords] = useState('');
    const [prompt, setPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [savedPrompts, setSavedPrompts] = useState<Prompt[]>([]);
    const [isCopied, setIsCopied] = useState(false);
    const { toast } = useToast();

    // Image generation state
    const [imagePrompt, setImagePrompt] = useState('');
    const [isGeneratingImage, setIsGeneratingImage] = useState(false);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);

    // Video generation state
    const [videoPrompt, setVideoPrompt] = useState('');
    const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
    const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);

    // Prompt Analysis state
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysis, setAnalysis] = useState<AnalyzePromptOutput | null>(null);

    useEffect(() => {
        try {
            const storedPrompts = localStorage.getItem('savedPrompts');
            if (storedPrompts) {
                setSavedPrompts(JSON.parse(storedPrompts));
            }
        } catch (error) {
            console.error("Failed to parse saved prompts from localStorage", error);
            setSavedPrompts([]);
        }
    }, []);

    const handleGenerate = async () => {
        if (!keywords.trim()) {
          toast({
            title: "Keywords required",
            description: "Please enter some keywords to generate a prompt.",
            variant: "destructive",
          });
          return;
        }
        setIsLoading(true);
        setAnalysis(null);
        try {
            const result = await generatePromptFromKeywords({ keywords });
            setPrompt(result.prompt);
        } catch (error) {
            console.error(error);
            toast({
              title: "Error Generating Prompt",
              description: "There was an issue generating the prompt. Please try again later.",
              variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleAnalyze = async () => {
        if (!prompt.trim()) {
            toast({
                title: "Prompt required",
                description: "Please enter a prompt to analyze.",
                variant: "destructive",
            });
            return;
        }
        setIsAnalyzing(true);
        setAnalysis(null);
        try {
            const result = await analyzePrompt({ prompt });
            setAnalysis(result);
        } catch (error) {
            console.error(error);
            toast({
                title: "Error Analyzing Prompt",
                description: "There was an issue analyzing the prompt. Please try again later.",
                variant: "destructive",
            });
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleGenerateImage = async () => {
        if (!imagePrompt.trim()) {
            toast({
                title: "Prompt required",
                description: "Please enter a prompt to generate an image.",
                variant: "destructive",
            });
            return;
        }
        setIsGeneratingImage(true);
        setGeneratedImage(null);
        try {
            const result = await generateImageFromPrompt({ prompt: imagePrompt });
            setGeneratedImage(result.imageUrl);
        } catch (error) {
            console.error(error);
            toast({
                title: "Error Generating Image",
                description: "There was an issue generating the image. Please try again later.",
                variant: "destructive",
            });
        } finally {
            setIsGeneratingImage(false);
        }
    };

    const handleGenerateVideo = async () => {
        if (!videoPrompt.trim()) {
            toast({
                title: "Prompt required",
                description: "Please enter a prompt to generate a video.",
                variant: "destructive",
            });
            return;
        }
        setIsGeneratingVideo(true);
        setGeneratedVideo(null);
        try {
            const result = await generateVideoFromPrompt({ prompt: videoPrompt });
            setGeneratedVideo(result.videoUrl);
        } catch (error) {
            console.error(error);
            toast({
                title: "Error Generating Video",
                description: "There was an issue generating the video. This can take a minute, so please try again.",
                variant: "destructive",
            });
        } finally {
            setIsGeneratingVideo(false);
        }
    };

    const handleCopy = () => {
        if (!prompt) return;
        navigator.clipboard.writeText(prompt);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    const handleSave = () => {
        if (!prompt.trim() || savedPrompts.includes(prompt)) return;
        const newSavedPrompts: Prompt[] = [prompt, ...savedPrompts];
        setSavedPrompts(newSavedPrompts);
        localStorage.setItem('savedPrompts', JSON.stringify(newSavedPrompts));
    };

    const handleDelete = (promptToDelete: Prompt) => {
        const newSavedPrompts = savedPrompts.filter(p => p !== promptToDelete);
        setSavedPrompts(newSavedPrompts);
        localStorage.setItem('savedPrompts', JSON.stringify(newSavedPrompts));
    };

    const handleLoad = (promptToLoad: Prompt) => {
        setPrompt(promptToLoad);
        setAnalysis(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="mx-auto p-4 md:p-8">
            <header className="text-center mb-8">
                <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary">PromptForge</h1>
                <p className="text-lg text-muted-foreground mt-2">Translate your keywords into powerful AI prompts, images, and videos.</p>
            </header>

            <main className="max-w-3xl mx-auto">
                <Tabs defaultValue="text" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="text"><Sparkles className="mr-2 h-4 w-4" />Prompt Forge</TabsTrigger>
                        <TabsTrigger value="image"><ImageIcon className="mr-2 h-4 w-4" />Image Forge</TabsTrigger>
                        <TabsTrigger value="video"><Video className="mr-2 h-4 w-4" />Video Forge</TabsTrigger>
                    </TabsList>
                    <TabsContent value="text">
                        <Card className="shadow-lg">
                            <CardHeader>
                                <CardTitle className="font-headline">Generate a New Prompt</CardTitle>
                                <CardDescription>Enter keywords and let our AI craft a detailed prompt for you.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="keywords">Keywords</Label>
                                    <Input
                                        id="keywords"
                                        placeholder="e.g., futuristic cityscape, neon lights, cyberpunk"
                                        value={keywords}
                                        onChange={(e) => setKeywords(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                                    />
                                </div>
                                <Button onClick={handleGenerate} disabled={isLoading || !keywords.trim()} className="w-full">
                                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                                    Generate Prompt
                                </Button>
                                <div className="space-y-2">
                                    <Label htmlFor="prompt">Generated Prompt</Label>
                                    <Textarea
                                        id="prompt"
                                        placeholder="Your generated prompt will appear here..."
                                        value={prompt}
                                        onChange={(e) => {
                                            setPrompt(e.target.value);
                                            setAnalysis(null);
                                        }}
                                        className="min-h-[150px] bg-accent/30"
                                    />
                                </div>
                                {isAnalyzing && (
                                    <div className="flex justify-center items-center p-4">
                                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                                        <p className="ml-4 text-muted-foreground">Analyzing your prompt...</p>
                                    </div>
                                )}
                                {analysis && (
                                    <div className="space-y-4 pt-4">
                                         <Alert>
                                            <SearchCheck className="h-4 w-4" />
                                            <AlertTitle className="font-headline">Prompt Analysis Complete</AlertTitle>
                                            <AlertDescription>
                                                Here are some suggestions to improve your prompt.
                                            </AlertDescription>
                                        </Alert>
                                        <Accordion type="single" collapsible className="w-full">
                                            {analysis.suggestions.map((suggestion, index) => (
                                                <AccordionItem value={`item-${index}`} key={index}>
                                                    <AccordionTrigger>{suggestion.title}</AccordionTrigger>
                                                    <AccordionContent>
                                                        {suggestion.description}
                                                    </AccordionContent>
                                                </AccordionItem>
                                            ))}
                                        </Accordion>
                                    </div>
                                )}
                            </CardContent>
                            <CardFooter className="justify-end space-x-2">
                                <Button variant="outline" onClick={handleAnalyze} disabled={!prompt || isAnalyzing}>
                                    {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <SearchCheck className="mr-2 h-4 w-4" />}
                                    Analyze
                                </Button>
                                <Button variant="outline" onClick={handleCopy} disabled={!prompt}>
                                    {isCopied ? <Check className="mr-2 h-4 w-4 text-green-500" /> : <Copy className="mr-2 h-4 w-4" />}
                                    {isCopied ? 'Copied' : 'Copy'}
                                </Button>
                                <Button onClick={handleSave} disabled={!prompt.trim() || savedPrompts.includes(prompt)}>
                                    <Save className="mr-2 h-4 w-4" />
                                    Save
                                </Button>
                            </CardFooter>
                        </Card>
                    </TabsContent>
                    <TabsContent value="image">
                        <Card className="shadow-lg">
                            <CardHeader>
                                <CardTitle className="font-headline">Generate an Image</CardTitle>
                                <CardDescription>Enter a prompt and let our AI create an image for you.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="image-prompt">Prompt</Label>
                                    <Textarea
                                        id="image-prompt"
                                        placeholder="e.g., a photorealistic image of a cat wearing a wizard hat"
                                        value={imagePrompt}
                                        onChange={(e) => setImagePrompt(e.target.value)}
                                        className="min-h-[100px]"
                                    />
                                </div>
                                <Button onClick={handleGenerateImage} disabled={isGeneratingImage || !imagePrompt.trim()} className="w-full">
                                    {isGeneratingImage ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ImageIcon className="mr-2 h-4 w-4" />}
                                    Generate Image
                                </Button>
                                {isGeneratingImage && (
                                    <div className="flex justify-center items-center p-8">
                                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                        <p className="ml-4 text-muted-foreground">Generating your image...</p>
                                    </div>
                                )}
                                {generatedImage && (
                                     <div className="mt-4 rounded-lg overflow-hidden border border-border">
                                        <Image
                                            src={generatedImage}
                                            alt="Generated image"
                                            width={512}
                                            height={512}
                                            className="w-full h-auto"
                                        />
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="video">
                        <Card className="shadow-lg">
                            <CardHeader>
                                <CardTitle className="font-headline">Generate a Video</CardTitle>
                                <CardDescription>Enter a prompt and let our AI create a short video for you. This may take a minute.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="video-prompt">Prompt</Label>
                                    <Textarea
                                        id="video-prompt"
                                        placeholder="e.g., A majestic dragon soaring over a mystical forest at dawn."
                                        value={videoPrompt}
                                        onChange={(e) => setVideoPrompt(e.target.value)}
                                        className="min-h-[100px]"
                                    />
                                </div>
                                <Button onClick={handleGenerateVideo} disabled={isGeneratingVideo || !videoPrompt.trim()} className="w-full">
                                    {isGeneratingVideo ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Video className="mr-2 h-4 w-4" />}
                                    Generate Video
                                </Button>
                                {isGeneratingVideo && (
                                    <div className="flex flex-col justify-center items-center p-8">
                                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                        <p className="mt-4 text-muted-foreground">Generating your video... This can take up to a minute.</p>
                                    </div>
                                )}
                                {generatedVideo && (
                                     <div className="mt-4 rounded-lg overflow-hidden border border-border">
                                        <video
                                            src={generatedVideo}
                                            controls
                                            className="w-full h-auto"
                                        />
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
                
            </main>
        </div>
    );
};

export default PromptForgeClient;
