import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Dimensions,
  Share,
  Modal,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { NewsArticle, CATEGORIES, NewsCategory, MOCK_NEWS_ARTICLES } from '../../services/api/newsData';
import { getSavedArticles, saveArticle, removeSavedArticle, isArticleSaved } from '../../services/storage/newsStorage';

const { width } = Dimensions.get('window');

export default function NewsScreen() {
  const router = useRouter();

  // Screen modes
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSavedView, setShowSavedView] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  // Saved articles state
  const [savedArticles, setSavedArticles] = useState<NewsArticle[]>([]);
  const [savedMap, setSavedMap] = useState<Record<string, boolean>>({});
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    loadSaved();
  }, []);

  const loadSaved = async () => {
    const list = await getSavedArticles();
    setSavedArticles(list);
    const map: Record<string, boolean> = {};
    list.forEach(item => {
      map[item.id] = true;
    });
    setSavedMap(map);
  };

  const toggleSaveArticle = async (article: NewsArticle) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (savedMap[article.id]) {
      await removeSavedArticle(article.id);
    } else {
      await saveArticle(article);
    }
    await loadSaved();
  };

  const toggleLike = (articleId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLikedMap(prev => ({ ...prev, [articleId]: !prev[articleId] }));
  };

  const handleShare = async (article: NewsArticle) => {
    try {
      await Share.share({
        title: article.title,
        message: `${article.title}\n\n${article.description}\n\nRead more on All-in-One Utility News.`,
      });
    } catch (e) {
      console.error(e);
    }
  };

  // Filtered lists
  const currentList = showSavedView ? savedArticles : MOCK_NEWS_ARTICLES;

  const filteredArticles = currentList.filter(article => {
    const matchCategory = selectedCategory === 'All' || article.category === selectedCategory;
    const matchSearch =
      searchQuery.trim() === '' ||
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const featuredArticle = filteredArticles.length > 0 ? filteredArticles[0] : null;
  const listArticles = filteredArticles.length > 0 ? filteredArticles.slice(1) : [];

  // -------------------------------------------------------------
  // VIEW 4: SAVED & OFFLINE (DARK THEMED VIEW)
  // -------------------------------------------------------------
  if (showSavedView) {
    return (
      <SafeAreaView style={styles.darkSafeArea}>
        {/* Header */}
        <View style={styles.darkHeader}>
          <TouchableOpacity onPress={() => setShowSavedView(false)} style={styles.darkHeaderBtn}>
            <Ionicons name="arrow-back" size={24} color="#ffffff" />
          </TouchableOpacity>
          <View style={styles.darkHeaderTitleWrap}>
            <View style={styles.darkIconBadge}>
              <Ionicons name="bookmark" size={20} color="#2f80ed" />
            </View>
            <View>
              <Text style={styles.darkTitle}>Saved News</Text>
              <Text style={styles.darkSubtitle}>Your saved articles</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.darkHeaderBtn}>
            <Ionicons name="search" size={22} color="#ffffff" />
          </TouchableOpacity>
        </View>

        {/* Category Pills (Dark) */}
        <View style={styles.categoriesContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
            {CATEGORIES.map(cat => {
              const isActive = selectedCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.darkCategoryPill, isActive && styles.darkActiveCategoryPill]}
                  onPress={() => setSelectedCategory(cat)}
                >
                  <Text style={[styles.darkCategoryText, isActive && styles.darkActiveCategoryText]}>{cat}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Saved List */}
        <ScrollView style={styles.flex1} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
          {filteredArticles.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="bookmark-outline" size={60} color="#334155" />
              <Text style={styles.darkEmptyText}>No saved articles yet in this category</Text>
            </View>
          ) : (
            filteredArticles.map(article => (
              <TouchableOpacity
                key={article.id}
                style={styles.darkArticleCard}
                activeOpacity={0.8}
                onPress={() => setSelectedArticle(article)}
              >
                <Image source={{ uri: article.imageUrl }} style={styles.darkCardThumb} />
                <View style={styles.darkCardInfo}>
                  <Text style={styles.darkCardTitle} numberOfLines={2}>
                    {article.title}
                  </Text>
                  <Text style={styles.darkCardMeta}>
                    {article.category} • {article.timeAgo}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => toggleSaveArticle(article)} style={styles.darkCardAction}>
                  <Ionicons name="ellipsis-vertical" size={20} color="#64748b" />
                </TouchableOpacity>
              </TouchableOpacity>
            ))
          )}

          {/* Read Offline Banner */}
          <View style={styles.offlineBanner}>
            <View style={styles.offlineIconWrap}>
              <Ionicons name="cloud-offline-outline" size={26} color="#94a3b8" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.offlineTitle}>Read Offline</Text>
              <Text style={styles.offlineSubtitle}>Your saved articles are available even without internet.</Text>
            </View>
          </View>
        </ScrollView>

        {/* Modal Article Details */}
        <ArticleDetailsModal
          article={selectedArticle}
          onClose={() => setSelectedArticle(null)}
          isSaved={selectedArticle ? !!savedMap[selectedArticle.id] : false}
          isLiked={selectedArticle ? !!likedMap[selectedArticle.id] : false}
          onToggleSave={() => selectedArticle && toggleSaveArticle(selectedArticle)}
          onToggleLike={() => selectedArticle && toggleLike(selectedArticle.id)}
          onShare={() => selectedArticle && handleShare(selectedArticle)}
        />
      </SafeAreaView>
    );
  }

  // -------------------------------------------------------------
  // VIEWS 1 & 2: HOME / CATEGORY FEED (LIGHT THEMED VIEW)
  // -------------------------------------------------------------
  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
          <Ionicons name="arrow-back" size={24} color="#091031" />
        </TouchableOpacity>

        <View style={styles.headerTitleWrap}>
          <View style={styles.headerIconBadge}>
            <Ionicons name="newspaper-outline" size={22} color="#2f80ed" />
          </View>
          <View>
            <Text style={styles.headerTitle}>
              {selectedCategory === 'All' ? 'News' : `${selectedCategory} News`}
            </Text>
            <Text style={styles.headerSubtitle}>
              {selectedCategory === 'All'
                ? 'Stay informed, every day'
                : `Latest updates from the ${selectedCategory.toLowerCase()} world`}
            </Text>
          </View>
        </View>

        {/* Toggle to Saved news */}
        <TouchableOpacity onPress={() => setShowSavedView(true)} style={styles.headerBtn}>
          <Ionicons name="bookmark-outline" size={24} color="#091031" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBarContainer}>
        <Ionicons name="search" size={20} color="#94a3b8" style={{ marginRight: 10 }} />
        <TextInput
          placeholder="Search news, topics, or keywords..."
          placeholderTextColor="#94a3b8"
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color="#94a3b8" />
          </TouchableOpacity>
        )}
      </View>

      {/* Category Pills (Screen 1 & 2) */}
      <View style={styles.categoriesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
          {CATEGORIES.map(cat => {
            const isActive = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.categoryPill, isActive && styles.activeCategoryPill]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[styles.categoryText, isActive && styles.activeCategoryText]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Articles Feed */}
      <ScrollView style={styles.flex1} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
        {/* Featured Big Hero Card */}
        {featuredArticle && (
          <TouchableOpacity
            style={styles.heroCard}
            activeOpacity={0.9}
            onPress={() => setSelectedArticle(featuredArticle)}
          >
            <Image source={{ uri: featuredArticle.imageUrl }} style={styles.heroImage} />
            <View style={styles.heroOverlay}>
              <View style={styles.heroTopRow}>
                {featuredArticle.isBreaking ? (
                  <View style={styles.badgeBreaking}>
                    <Text style={styles.badgeBreakingText}>Breaking</Text>
                  </View>
                ) : featuredArticle.isTrending ? (
                  <View style={styles.badgeTrending}>
                    <Text style={styles.badgeTrendingText}>Trending</Text>
                  </View>
                ) : (
                  <View style={styles.badgeCategory}>
                    <Text style={styles.badgeCategoryText}>{featuredArticle.category}</Text>
                  </View>
                )}
                <Text style={styles.heroTime}>{featuredArticle.timeAgo}</Text>
              </View>

              <Text style={styles.heroTitle} numberOfLines={3}>
                {featuredArticle.title}
              </Text>
              <Text style={styles.heroDescription} numberOfLines={2}>
                {featuredArticle.description}
              </Text>

              <View style={styles.heroArrowBtn}>
                <Ionicons name="arrow-forward" size={18} color="#091031" />
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* Regular Article List Cards */}
        <View style={styles.articleList}>
          {listArticles.map(article => {
            const isSaved = !!savedMap[article.id];
            return (
              <TouchableOpacity
                key={article.id}
                style={styles.articleCard}
                activeOpacity={0.8}
                onPress={() => setSelectedArticle(article)}
              >
                <Image source={{ uri: article.imageUrl }} style={styles.articleThumb} />
                <View style={styles.articleInfo}>
                  <Text style={styles.articleTitle} numberOfLines={2}>
                    {article.title}
                  </Text>
                  <Text style={styles.articleMeta}>
                    {article.category} • {article.timeAgo}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => toggleSaveArticle(article)} style={styles.bookmarkBtn}>
                  <Ionicons
                    name={isSaved ? 'bookmark' : 'bookmark-outline'}
                    size={22}
                    color={isSaved ? '#2f80ed' : '#94a3b8'}
                  />
                </TouchableOpacity>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* VIEW 3: ARTICLE DETAILS MODAL */}
      <ArticleDetailsModal
        article={selectedArticle}
        onClose={() => setSelectedArticle(null)}
        isSaved={selectedArticle ? !!savedMap[selectedArticle.id] : false}
        isLiked={selectedArticle ? !!likedMap[selectedArticle.id] : false}
        onToggleSave={() => selectedArticle && toggleSaveArticle(selectedArticle)}
        onToggleLike={() => selectedArticle && toggleLike(selectedArticle.id)}
        onShare={() => selectedArticle && handleShare(selectedArticle)}
      />
    </SafeAreaView>
  );
}

// -------------------------------------------------------------
// VIEW 3: FULL ARTICLE DETAILS MODAL COMPONENT
// -------------------------------------------------------------
interface ArticleDetailsModalProps {
  article: NewsArticle | null;
  onClose: () => void;
  isSaved: boolean;
  isLiked: boolean;
  onToggleSave: () => void;
  onToggleLike: () => void;
  onShare: () => void;
}

function ArticleDetailsModal({
  article,
  onClose,
  isSaved,
  isLiked,
  onToggleSave,
  onToggleLike,
  onShare,
}: ArticleDetailsModalProps) {
  if (!article) return null;

  return (
    <Modal visible={!!article} animationType="slide" presentationStyle="fullScreen">
      <SafeAreaView style={styles.detailsSafeArea}>
        {/* Details Top Bar */}
        <View style={styles.detailsHeader}>
          <TouchableOpacity onPress={onClose} style={styles.headerBtn}>
            <Ionicons name="arrow-back" size={24} color="#091031" />
          </TouchableOpacity>
          <View style={styles.detailsHeaderActions}>
            <TouchableOpacity onPress={onToggleSave} style={styles.headerBtn}>
              <Ionicons
                name={isSaved ? 'bookmark' : 'bookmark-outline'}
                size={24}
                color={isSaved ? '#2f80ed' : '#091031'}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={onShare} style={styles.headerBtn}>
              <Ionicons name="sparkles-outline" size={24} color="#091031" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.flex1} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
          {/* Main Hero Image */}
          <Image source={{ uri: article.imageUrl }} style={styles.detailsImage} />

          <View style={styles.detailsBody}>
            {/* Meta Row */}
            <View style={styles.detailsMetaRow}>
              <View style={styles.detailsCategoryBadge}>
                <Text style={styles.detailsCategoryText}>{article.category}</Text>
              </View>
              <Text style={styles.detailsTime}>{article.timeAgo}</Text>
            </View>

            {/* Title */}
            <Text style={styles.detailsTitle}>{article.title}</Text>

            {/* Description / Summary */}
            <Text style={styles.detailsDescription}>{article.description}</Text>

            {/* In-content secondary image preview */}
            <Image
              source={{ uri: article.imageUrl }}
              style={styles.detailsSecondaryImage}
            />

            {/* Article Content */}
            <Text style={styles.detailsContentText}>{article.content}</Text>
          </View>
        </ScrollView>

        {/* Bottom Floating Action Bar */}
        <View style={styles.detailsActionBar}>
          <TouchableOpacity
            style={[styles.actionBtn, isLiked && styles.actionBtnActive]}
            onPress={onToggleLike}
          >
            <Ionicons name={isLiked ? 'heart' : 'heart-outline'} size={20} color={isLiked ? '#ef4444' : '#091031'} />
            <Text style={[styles.actionBtnText, isLiked && { color: '#ef4444' }]}>
              Like {isLiked ? article.likes + 1 : article.likes}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, isSaved && styles.actionBtnActive]}
            onPress={onToggleSave}
          >
            <Ionicons name={isSaved ? 'bookmark' : 'bookmark-outline'} size={20} color={isSaved ? '#2f80ed' : '#091031'} />
            <Text style={[styles.actionBtnText, isSaved && { color: '#2f80ed' }]}>Save</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={onShare}>
            <Ionicons name="share-social-outline" size={20} color="#091031" />
            <Text style={styles.actionBtnText}>Share</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

// -------------------------------------------------------------
// STYLES
// -------------------------------------------------------------
const styles = StyleSheet.create({
  flex1: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
  },
  headerBtn: {
    padding: 6,
  },
  headerTitleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
  },
  headerIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#091031',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },

  // Search Bar
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginBottom: 15,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#091031',
  },

  // Categories
  categoriesContainer: {
    marginBottom: 15,
  },
  categoryScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  activeCategoryPill: {
    backgroundColor: '#2f80ed',
    borderColor: '#2f80ed',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  activeCategoryText: {
    color: '#ffffff',
  },

  // Hero Big Card
  heroCard: {
    height: 250,
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 20,
    position: 'relative',
    backgroundColor: '#091031',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    opacity: 0.75,
  },
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    top: 0,
    padding: 20,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(9, 16, 49, 0.4)',
  },
  heroTopRow: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgeBreaking: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeBreakingText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  badgeTrending: {
    backgroundColor: '#8b5cf6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeTrendingText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  badgeCategory: {
    backgroundColor: '#2f80ed',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeCategoryText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  heroTime: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    fontWeight: '500',
  },
  heroTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
    marginBottom: 6,
    paddingRight: 40,
  },
  heroDescription: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 13,
    lineHeight: 18,
  },
  heroArrowBtn: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Article List
  articleList: {
    gap: 14,
  },
  articleCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  articleThumb: {
    width: 75,
    height: 75,
    borderRadius: 14,
    backgroundColor: '#e2e8f0',
  },
  articleInfo: {
    flex: 1,
    marginHorizontal: 14,
  },
  articleTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#091031',
    lineHeight: 20,
    marginBottom: 6,
  },
  articleMeta: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '500',
  },
  bookmarkBtn: {
    padding: 8,
  },

  // -------------------------------------------------------------
  // DARK / SAVED VIEW STYLES
  // -------------------------------------------------------------
  darkSafeArea: {
    flex: 1,
    backgroundColor: '#0a0f1d',
  },
  darkHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
  },
  darkHeaderBtn: {
    padding: 6,
  },
  darkHeaderTitleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 10,
  },
  darkIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  darkTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
  },
  darkSubtitle: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 2,
  },
  darkCategoryPill: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1e293b',
  },
  darkActiveCategoryPill: {
    backgroundColor: '#2f80ed',
  },
  darkCategoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8',
  },
  darkActiveCategoryText: {
    color: '#ffffff',
  },
  darkArticleCard: {
    flexDirection: 'row',
    backgroundColor: '#131b2e',
    borderRadius: 18,
    padding: 12,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  darkCardThumb: {
    width: 70,
    height: 70,
    borderRadius: 14,
    backgroundColor: '#1e293b',
  },
  darkCardInfo: {
    flex: 1,
    marginHorizontal: 14,
  },
  darkCardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#f8fafc',
    lineHeight: 20,
    marginBottom: 6,
  },
  darkCardMeta: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  darkCardAction: {
    padding: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  darkEmptyText: {
    color: '#64748b',
    fontSize: 14,
    marginTop: 12,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#162035',
    borderRadius: 20,
    padding: 18,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  offlineIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  offlineTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  offlineSubtitle: {
    fontSize: 13,
    color: '#94a3b8',
    lineHeight: 18,
  },

  // -------------------------------------------------------------
  // ARTICLE DETAILS MODAL STYLES
  // -------------------------------------------------------------
  detailsSafeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  detailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  detailsHeaderActions: {
    flexDirection: 'row',
    gap: 10,
  },
  detailsImage: {
    width: '100%',
    height: 260,
    backgroundColor: '#f1f5f9',
  },
  detailsBody: {
    padding: 22,
  },
  detailsMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  detailsCategoryBadge: {
    backgroundColor: '#2f80ed',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },
  detailsCategoryText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  detailsTime: {
    fontSize: 13,
    color: '#94a3b8',
    fontWeight: '500',
  },
  detailsTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#091031',
    lineHeight: 30,
    marginBottom: 14,
  },
  detailsDescription: {
    fontSize: 15,
    color: '#475569',
    lineHeight: 24,
    marginBottom: 20,
  },
  detailsSecondaryImage: {
    width: '100%',
    height: 180,
    borderRadius: 18,
    marginVertical: 16,
    backgroundColor: '#f1f5f9',
  },
  detailsContentText: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 24,
  },
  detailsActionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 20,
    backgroundColor: '#f8fafc',
    gap: 6,
  },
  actionBtnActive: {
    backgroundColor: '#eff6ff',
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#091031',
  },
});
