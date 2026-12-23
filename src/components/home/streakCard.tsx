import { Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

export type DayStatus = "done" | "rest" | "unlogged" | "invalid";
export type WeekDay = { label: string; status: DayStatus; isToday: boolean };

type StreakCardProps = {
   streak: number;
   weeklyGoal: number;
   week: WeekDay[];
};

function DayCircle({ status, isToday }: { status: DayStatus; isToday: boolean }) {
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

   if (status === "invalid") {
      return (
         <View className="h-9 w-9 items-center justify-center rounded-full bg-black/20">
            <Text className="text-xs font-bold text-white"></Text>
         </View>
      );
   }

   // Only today gets the white outline; other unlogged days use the faded circle below
   if (status === "unlogged" && isToday) {
      return <View className="h-9 w-9 rounded-full border-2 border-white" />;
   }

   return <View className="h-9 w-9 rounded-full bg-white/15" />;
}

export function StreakCard({ streak, weeklyGoal, week }: StreakCardProps) {
   const doneThisWeek = week.filter((day) => day.status === "done").length;

   return (
      <LinearGradient
         colors={["#DC5863", "#C94358"]}
         start={{ x: 0, y: 0 }}
         end={{ x: 1, y: 1 }}
         style={{
            borderRadius: 24,
            padding: 20,
            shadowColor: "#C94358",
            shadowOpacity: 0.12,
            shadowRadius: 16,
            shadowOffset: { width: 0, height: 6 },
            elevation: 4,
         }}
      >
         <View className="flex-row items-center">
            <View className="h-14 w-14 items-center justify-center rounded-full bg-white/20">
               <Ionicons name="flame" size={26} color="white" />
            </View>

            <View className="ml-4 flex-1">
               <Text className="text-4xl font-extrabold text-white">{streak}</Text>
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
            {week.map((day, index) => (
               <View key={index} className="items-center gap-2">
                  <Text className="text-xs font-bold text-white/85">{day.label}</Text>
                  <DayCircle status={day.status} isToday={day.isToday} />
               </View>
            ))}
         </View>
      </LinearGradient>
   );
}
