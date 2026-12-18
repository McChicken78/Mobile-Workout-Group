import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthProvider";

import dayjs from "dayjs";

// Placeholder data until the screen is wired up
type DayStatus = "done" | "rest" | "today" | "upcoming";

const WEEK: { label: string; status: DayStatus }[] = [
   { label: "M", status: "done" },
   { label: "T", status: "rest" },
   { label: "W", status: "done" },
   { label: "T", status: "today" },
   { label: "F", status: "upcoming" },
   { label: "S", status: "upcoming" },
   { label: "S", status: "upcoming" },
];

const CREW = [
   { name: "Jordan", lastLogged: "Logged today", streak: 18, color: "#5B8DEF" },
   { name: "Maya", lastLogged: "Logged today", streak: 12, color: "#F2A541" },
   { name: "Sam", lastLogged: "2 days ago", streak: 4, color: "#4CB782" },
];

const cardShadow = {
   shadowColor: "#C94358",
   shadowOpacity: 0.12,
   shadowRadius: 16,
   shadowOffset: { width: 0, height: 6 },
   elevation: 4,
};

function DayCircle({ status }: { status: DayStatus }) {
   if (status === "done") {
      return (
         <View className="h-9 w-9 items-center justify-center rounded-full bg-white">
            <Ionicons name="checkmark" size={18} color="#C94358" />
         </View>
      );
   }

   if (status === "rest") {
      return (
         <View className="h-9 w-9 items-center justify-center rounded-full bg-white/25">
            <Text className="text-xs font-bold text-white">R</Text>
         </View>
      );
   }

   if (status === "today") {
      return <View className="h-9 w-9 rounded-full border-2 border-white" />;
   }

   return <View className="h-9 w-9 rounded-full bg-white/15" />;
}

export default function Home() {
   const { profile } = useAuth();

   const name = profile?.first_name || profile?.display_name || "";
   const initial = name.charAt(0).toUpperCase();
   const doneThisWeek = WEEK.filter((day) => day.status === "done").length;
   const weeklyGoal = profile?.weekly_goal ?? 4;

   return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-[#FFF5F6]">
         {/* Bottom padding keeps the last card clear of the floating navbar */}
         <ScrollView contentContainerClassName="px-5 pt-4 pb-36" showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View className="flex-row items-center justify-between">
               <View>
                  <Text className="text-sm font-semibold text-neutral-500">
                     {dayjs().format("dddd, MMM D")}
                  </Text>
                  <Text className="mt-0.5 text-2xl font-bold text-neutral-900">
                     Hi, {name}
                  </Text>
               </View>

               <LinearGradient
                  colors={["#F2994A", "#DC5863"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                     width: 48,
                     height: 48,
                     borderRadius: 24,
                     borderWidth: 2,
                     borderColor: "white",
                     alignItems: "center",
                     justifyContent: "center",
                  }}
               >
                  <Text className="text-lg font-bold text-white">{initial}</Text>
               </LinearGradient>
            </View>

            {/* Streak card */}
            <LinearGradient
               colors={["#DC5863", "#C94358"]}
               start={{ x: 0, y: 0 }}
               end={{ x: 1, y: 1 }}
               style={{ marginTop: 20, borderRadius: 24, padding: 20, ...cardShadow }}
            >
               <View className="flex-row items-center">
                  <View className="h-14 w-14 items-center justify-center rounded-full bg-white/20">
                     <Ionicons name="flame" size={26} color="white" />
                  </View>

                  <View className="ml-4 flex-1">
                     <Text className="text-4xl font-extrabold text-white">{profile?.streak ?? 0}</Text>
                     <Text className="-mt-1 text-sm font-semibold text-white/90">day streak</Text>
                  </View>

                  <View className="rounded-full bg-white/20 px-3 py-1.5">
                     <Text className="text-xs font-bold text-white">
                        {doneThisWeek} of {weeklyGoal} this week
                     </Text>
                  </View>
               </View>

               <View className="my-4 h-px bg-white/25" />

               <View className="flex-row justify-between">
                  {WEEK.map((day, index) => (
                     <View key={index} className="items-center gap-2">
                        <Text className="text-xs font-bold text-white/85">{day.label}</Text>
                        <DayCircle status={day.status} />
                     </View>
                  ))}
               </View>
            </LinearGradient>

            {/* Log buttons */}
            <View className="mt-4 flex-row gap-3">
               <Pressable
                  className="flex-[2] flex-row items-center justify-center gap-2 rounded-2xl bg-[#C94358] py-4"
                  style={cardShadow}
               >
                  <Ionicons name="add" size={22} color="white" />
                  <Text className="text-base font-bold text-white">Log today</Text>
               </Pressable>

               <Pressable className="flex-1 items-center justify-center rounded-2xl border border-[#F1D9DC] bg-white py-4">
                  <Text className="text-base font-semibold text-neutral-600">Rest day</Text>
               </Pressable>
            </View>

            {/* Crew */}
            <View className="mt-4 rounded-3xl bg-white px-5 pb-2 pt-5" style={cardShadow}>
               <View className="mb-2 flex-row items-center justify-between">
                  <Text className="text-lg font-bold text-neutral-900">Kettle Crew</Text>
                  <Pressable>
                     <Text className="text-sm font-bold text-[#C94358]">See all</Text>
                  </Pressable>
               </View>

               {CREW.map((member, index) => (
                  <View
                     key={member.name}
                     className={`flex-row items-center py-3 ${index > 0 ? "border-t border-neutral-100" : ""}`}
                  >
                     <View
                        className="h-11 w-11 items-center justify-center rounded-full"
                        style={{ backgroundColor: member.color }}
                     >
                        <Text className="text-base font-bold text-white">{member.name.charAt(0)}</Text>
                     </View>

                     <View className="ml-3 flex-1">
                        <Text className="text-base font-semibold text-neutral-900">{member.name}</Text>
                        <Text className="text-sm text-neutral-500">{member.lastLogged}</Text>
                     </View>

                     <View className="flex-row items-center gap-1 rounded-full bg-[#FFF1E3] px-3 py-1">
                        <Ionicons name="flame" size={13} color="#F2994A" />
                        <Text className="text-sm font-bold text-[#B86A2B]">{member.streak}</Text>
                     </View>
                  </View>
               ))}
            </View>
         </ScrollView>
      </SafeAreaView>
   );
}
