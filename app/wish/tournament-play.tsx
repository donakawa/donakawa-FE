import {
  useSelectTournamentItem,
  useTournament,
  useTournamentResult,
  useTournamentRound,
} from "@/api/tournaments";
import { getApiErrorMessage } from "@/api/types";
import { useWishItems } from "@/api/wishlist";
import ChoiceButton from "@/components/buyOrNot/ChoiceButton";
import SpeechBubble from "@/components/common/SpeechBubble";
import TournamentMenu from "@/components/wish/TournamentMenu";
import WishFlowTitleBanner from "@/components/wish/WishFlowTitleBanner";
import WishFlowTopBar from "@/components/wish/WishFlowTopBar";
import WishItemCard from "@/components/wish/WishItemCard";
import { StatusBar } from "expo-status-bar";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { analytics } from "@/utils/analytics";

const ROUND_QUESTION = "둘 중에 더 갖고 싶은 위시템은?";

// 전체 라운드 수로 현재 몇 강인지 계산 (예: 3라운드 중 1라운드 = 8강)
const toRoundLabel = (round: number, totalRounds: number) => {
  const remaining = 2 ** (totalRounds - round + 1);
  return remaining === 2 ? "결승" : `${remaining}강`;
};

export default function TournamentPlayScreen() {
  const router = useRouter();
  const { id: idParam } = useLocalSearchParams<{ id: string }>();
  const id = Number(idParam);
  const hasId = Number.isFinite(id);

  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [finishedLocally, setFinishedLocally] = useState(false);

  const tournamentQuery = useTournament(id, { enabled: hasId });
  const isFinished = finishedLocally || tournamentQuery.data?.isFinished === true;

  const roundQuery = useTournamentRound(id, {
    enabled: hasId && tournamentQuery.data?.isFinished === false && !finishedLocally,
  });
  const resultQuery = useTournamentResult(id, { enabled: hasId && isFinished });
  const selectItem = useSelectTournamentItem();

  const round = roundQuery.data;
  const winner = resultQuery.data?.winner;

  // TODO: 결과에 위시 아이템 id가 없어(토너먼트 아이템 id만 옴) 위시 목록에서 같은 아이템을 찾아 연결
  const wishItemsQuery = useWishItems({ status: "WISHLISTED" }, { enabled: !!winner });
  const winnerWishItem = useMemo(
    () =>
      winner
        ? wishItemsQuery.data?.pages
            .flatMap((page) => page.wishitems)
            .find(
              (item) =>
                item.type === winner.type &&
                item.name === winner.name &&
                item.price === winner.price,
            )
        : undefined,
    [winner, wishItemsQuery.data],
  );

  const goToWinnerItem = () => {
    if (!winnerWishItem) {
      Alert.alert("위시템을 찾을 수 없어요", "이미 구매했거나 삭제된 위시템일 수 있어요.");
      return;
    }
    router.push({
      pathname: "/wish/item",
      params: { id: winnerWishItem.id, type: winnerWishItem.type, from: "tournament" },
    });
  };

  const handleSelect = (selectedItemId: number) => {
    if (selectItem.isPending || !round) return;
    const droppedItem = [round.leftItem, round.rightItem].find((item) => item.id !== selectedItemId);
    selectItem.mutate(
      { id, selectedItemId },
      {
        onSuccess: ({ isFinished: done }) => {
          if (droppedItem) {
            analytics.logEvent("tournament_drop_item", {
              item_name: droppedItem.name,
              tournament_id: id,
              round: round.round,
            });
          }
          if (done) {
            setFinishedLocally(true);
            analytics.logEvent("tournament_complete", {
              tournament_id: id,
              total_items: tournamentQuery.data?.totalItems ?? 0,
            });
          }
        },
        onError: (error) => Alert.alert("선택 실패", getApiErrorMessage(error)),
      },
    );
  };

  const isLoading = isFinished ? resultQuery.isLoading : tournamentQuery.isLoading || roundQuery.isLoading;
  const loadError = isFinished ? resultQuery.error : (tournamentQuery.error ?? roundQuery.error);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <WishFlowTopBar
        onBack={() => router.back()}
        rightVariant="menu"
        onRightPress={() => setIsMenuVisible(true)}
      />

      <View style={styles.mainPanel}>
        <WishFlowTitleBanner
          title="토너먼트"
          subtitle={
            isFinished
              ? "당신의 최종선택은?"
              : round
                ? toRoundLabel(round.round, round.totalRounds)
                : undefined
          }
          topRadius
        />

        <View style={styles.body}>
          {isLoading ? (
            <ActivityIndicator style={styles.loading} color="#7EC985" />
          ) : loadError || !hasId ? (
            <View style={styles.center}>
              <Text style={styles.errorText}>{getApiErrorMessage(loadError, "토너먼트를 불러오지 못했어요.")}</Text>
              <ChoiceButton text="돌아가기" onPress={() => router.back()} />
            </View>
          ) : isFinished && winner ? (
            <ScrollView contentContainerStyle={styles.resultArea}>
              <SpeechBubble text={"고민 끝!\n이 위시템이 최종 선택이야!"} />

              <Image
                source={require("@/assets/images/tournament/hamster.png")}
                style={styles.hamster}
                resizeMode="contain"
              />

              <View style={styles.winnerCard}>
                <WishItemCard
                  name={winner.name}
                  price={winner.price}
                  image={winner.imageUrl ?? undefined}
                  onPress={goToWinnerItem}
                />
              </View>

              <View style={styles.buttonArea}>
                <ChoiceButton
                  text="위시템 보러 가기"
                  onPress={goToWinnerItem}
                />
                <ChoiceButton
                  text="새 토너먼트 하기"
                  onPress={() => router.replace("/wish/tournament-select")}
                />
              </View>
            </ScrollView>
          ) : round ? (
            <View style={styles.matchArea}>
              <Text style={styles.progressText}>
                {round.matchIndex + 1} / {round.matchesInRound}
              </Text>

              <SpeechBubble text={ROUND_QUESTION} />

              <View style={styles.matchRow}>
                {[round.leftItem, round.rightItem].map((item, index) => (
                  <View key={item.id} style={styles.matchSlot}>
                    {index === 1 && <Text style={styles.vsText}>VS</Text>}
                    <WishItemCard
                      name={item.name}
                      price={item.price}
                      image={item.imageUrl ?? undefined}
                      onPress={() => handleSelect(item.id)}
                    />
                  </View>
                ))}
              </View>

              <Text style={styles.helperText}>
                {selectItem.isPending ? "다음 대결을 준비 중이에요..." : "*더 갖고 싶은 위시템을 터치해 주세요."}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      <TournamentMenu visible={isMenuVisible} onClose={() => setIsMenuVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FBFBF5",
  },
  mainPanel: {
    flex: 1,
    backgroundColor: "#F0FFE5",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: "hidden",
  },
  body: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
  },
  loading: {
    marginTop: 80,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  errorText: {
    color: "#787D79",
    fontSize: 14,
    fontFamily: "Galmuri9",
    textAlign: "center",
  },
  matchArea: {
    flex: 1,
    alignItems: "center",
    gap: 24,
  },
  progressText: {
    alignSelf: "flex-end",
    color: "#AAAFAB",
    fontSize: 12,
    fontFamily: "Galmuri9",
    lineHeight: 18,
  },
  matchRow: {
    flexDirection: "row",
    alignSelf: "stretch",
    gap: 7,
  },
  matchSlot: {
    flex: 1,
  },
  vsText: {
    position: "absolute",
    top: 70,
    left: -17,
    zIndex: 1,
    color: "#E67972",
    fontSize: 16,
    fontFamily: "GalmuriBold",
    fontWeight: "700",
  },
  helperText: {
    color: "#AAAFAB",
    fontSize: 12,
    fontFamily: "Galmuri9",
  },
  resultArea: {
    alignItems: "center",
  },
  hamster: {
    width: 87,
    height: 109,
    marginTop: 8,
  },
  winnerCard: {
    width: 164,
    marginTop: 12,
  },
  buttonArea: {
    marginTop: 24,
    gap: 12,
  },
});
