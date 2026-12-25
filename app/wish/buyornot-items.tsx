import { useCreateChat } from "@/api/chats";
import { getApiErrorMessage } from "@/api/types";
import {
  toWishItemKey,
  useWishFolderItems,
  useWishItemImage,
  useWishItems,
  type WishItemSummary,
} from "@/api/wishlist";
import AiConsentModal from "@/components/buyOrNot/AiConsentModal";
import WishFlowBottomBar from "@/components/wish/WishFlowBottomBar";
import WishFlowTitleBanner from "@/components/wish/WishFlowTitleBanner";
import WishFlowTopBar from "@/components/wish/WishFlowTopBar";
import WishItemCard from "@/components/wish/WishItemCard";
import { useAiConsent } from "@/hooks/useAiConsent";
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, FlatList, StyleSheet, View } from "react-native";

const ALL_FOLDER_ID = "all";
const PAGE_TAKE = 10;

export default function BuyOrNotItemsScreen() {
  const router = useRouter();
  const { folderId = ALL_FOLDER_ID } = useLocalSearchParams<{ folderId?: string }>();
  const isAllFolder = folderId === ALL_FOLDER_ID;

  const allItemsQuery = useWishItems(
    { status: "WISHLISTED", take: PAGE_TAKE },
    { enabled: isAllFolder },
  );
  const folderItemsQuery = useWishFolderItems(folderId, PAGE_TAKE, {
    enabled: !isAllFolder,
  });
  const itemsQuery = isAllFolder ? allItemsQuery : folderItemsQuery;
  const items = itemsQuery.data?.pages.flatMap((page) => page.wishitems) ?? [];
  const getItemImage = useWishItemImage();

  const [selected, setSelected] = useState<WishItemSummary | null>(null);
  const createChat = useCreateChat();
  const aiConsent = useAiConsent();
  const [isConsentModalVisible, setIsConsentModalVisible] = useState(false);

  const canConfirm = selected !== null && !createChat.isPending;

  const selectItem = (item: WishItemSummary) => {
    setSelected((prev) =>
      prev && toWishItemKey(prev) === toWishItemKey(item) ? null : item,
    );
  };

  const startChat = () => {
    if (!selected) return;
    createChat.mutate(
      // TODO: 위시 API의 id는 string, 채팅 API의 wishItemId는 number라 변환 (API 타입 통일 필요)
      { wishItemId: Number(selected.id), type: selected.type },
      {
        onSuccess: ({ id }) =>
          router.push({
            pathname: "/buyOrNot",
            params: { chatId: String(id), wishItemId: selected.id, type: selected.type },
          }),
        onError: (error) => Alert.alert("살말추천 시작 실패", getApiErrorMessage(error)),
      },
    );
  };

  // 외부 AI로 정보가 전송되기 전에 동의 여부 확인
  const handleConfirm = () => {
    if (!selected) return;
    if (!aiConsent.hasAgreed) {
      setIsConsentModalVisible(true);
      return;
    }
    startChat();
  };

  const handleAgree = async () => {
    setIsConsentModalVisible(false);
    await aiConsent.agree();
    startChat();
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <WishFlowTopBar onBack={() => router.back()} rightVariant="menu" />

      <WishFlowTitleBanner title="고민되는 위시를 선택" dotCount={1} />

      <FlatList
        data={items}
        keyExtractor={toWishItemKey}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 20 }} />}
        onEndReached={() => {
          if (itemsQuery.hasNextPage && !itemsQuery.isFetchingNextPage) {
            itemsQuery.fetchNextPage();
          }
        }}
        renderItem={({ item }) => (
          <View style={styles.itemWrapper}>
            <WishItemCard
              name={item.name}
              price={item.price}
              image={getItemImage(item)}
              selectable
              selected={selected !== null && toWishItemKey(selected) === toWishItemKey(item)}
              onPress={() => selectItem(item)}
            />
          </View>
        )}
      />

      <WishFlowBottomBar canConfirm={canConfirm} onConfirm={handleConfirm} />

      <AiConsentModal
        visible={isConsentModalVisible}
        onCancel={() => setIsConsentModalVisible(false)}
        onAgree={handleAgree}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FBFBF5",
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 160,
  },
  row: {
    gap: 7,
    justifyContent: "flex-start",
  },
  itemWrapper: {
    flex: 1,
    maxWidth: "50%",
  },
});
