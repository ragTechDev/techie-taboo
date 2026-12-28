export interface TabooWord {
  index: number;
  word: string;
  taboo: string[];
  explanation: string;
  category: string;
}

export interface TabooCard {
  id: string;
  top: TabooWord;
  bottom: TabooWord;
  createdAt: Date;
}

/** What someone types into the custom card form */
export interface CustomCard {
  topWord: string;
  topTaboo: string;
  bottomWord: string;
  bottomTaboo: string;
}

export interface Category {
  name: string;
  color: string;
  textColor: string;
  keywords: string[];
}

export interface CardGenerationOptions {
  baseColor: string;
  background: string;
  strokeColor: string;
  matchStrokeBackground: boolean;
  category?: string;
  teacherImage?: string;
  peekOutImage?: string;
}
