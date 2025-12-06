import { useI18n, LANGUAGES, Language } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandGroup, CommandItem, CommandList } from "@/components/ui/command";
import { Check, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

export function LanguageSwitcher() {
  const { language, setLanguage } = useI18n();
  const [open, setOpen] = useState(false);

  const currentLanguage = LANGUAGES.find(l => l.code === language);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="gap-2"
          data-testid="button-language-switcher"
        >
          <img 
            src={`https://flagcdn.com/24x18/${currentLanguage?.flag}.png`}
            alt={currentLanguage?.name}
            className="h-4 w-5 object-cover rounded-sm"
          />
          <span className="hidden sm:inline">{currentLanguage?.name}</span>
          <Globe className="h-4 w-4 sm:hidden" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-48 p-0" align="end">
        <Command>
          <CommandList>
            <CommandGroup>
              {LANGUAGES.map((lang) => (
                <CommandItem
                  key={lang.code}
                  value={lang.code}
                  onSelect={() => {
                    setLanguage(lang.code as Language);
                    setOpen(false);
                  }}
                  className="flex items-center gap-2 cursor-pointer"
                  data-testid={`option-language-${lang.code}`}
                >
                  <img 
                    src={`https://flagcdn.com/24x18/${lang.flag}.png`}
                    alt={lang.name}
                    className="h-4 w-5 object-cover rounded-sm"
                  />
                  <span className={cn(language === lang.code && "font-medium")}>{lang.name}</span>
                  {language === lang.code && <Check className="ml-auto h-4 w-4" />}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
