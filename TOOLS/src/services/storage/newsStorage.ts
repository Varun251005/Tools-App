import AsyncStorage from '@react-native-async-storage/async-storage';
import { NewsArticle } from '../api/newsData';

const SAVED_NEWS_KEY = '@saved_news_articles';

export const getSavedArticles = async (): Promise<NewsArticle[]> => {
  try {
    const raw = await AsyncStorage.getItem(SAVED_NEWS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Error fetching saved news:', e);
    return [];
  }
};

export const saveArticle = async (article: NewsArticle): Promise<boolean> => {
  try {
    const saved = await getSavedArticles();
    if (!saved.some(item => item.id === article.id)) {
      const updated = [article, ...saved];
      await AsyncStorage.setItem(SAVED_NEWS_KEY, JSON.stringify(updated));
      return true;
    }
    return false;
  } catch (e) {
    console.error('Error saving news article:', e);
    return false;
  }
};

export const removeSavedArticle = async (articleId: string): Promise<boolean> => {
  try {
    const saved = await getSavedArticles();
    const updated = saved.filter(item => item.id !== articleId);
    await AsyncStorage.setItem(SAVED_NEWS_KEY, JSON.stringify(updated));
    return true;
  } catch (e) {
    console.error('Error removing news article:', e);
    return false;
  }
};

export const isArticleSaved = async (articleId: string): Promise<boolean> => {
  try {
    const saved = await getSavedArticles();
    return saved.some(item => item.id === articleId);
  } catch (e) {
    return false;
  }
};
