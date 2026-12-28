import { useEffect, useState, type ReactNode } from "react";
import { Modal, Pressable, View, useWindowDimensions } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";

const DURATION = 300;

type Props = {
   visible: boolean;
   onClose: () => void;
   onShow?: () => void;
   // Where the sheet's top edge should stop, measured from the top of the screen (from measureInWindow).
   // Leave it out and the sheet is only as tall as its content.
   top?: number;
   children: ReactNode;
};

// General bottom sheet: backdrop, white panel, handle and close button. Put the content in as children.
export function BottomSheet({ visible, onClose, onShow, top, children }: Props) {
   const { height: windowHeight } = useWindowDimensions();
   // The modal's real height, which can differ from the window's on Android (it covers the system bars)
   const [screenHeight, setScreenHeight] = useState(windowHeight);
   // Stays true while the sheet slides down, so the Modal doesn't vanish before the animation finishes
   const [open, setOpen] = useState(visible);
   if (visible && !open) setOpen(true);
   // 0 = hidden, 1 = fully up
   const progress = useSharedValue(0);

   useEffect(() => {
      if (visible) {
         progress.value = withTiming(1, { duration: DURATION });
         return;
      }

      progress.value = withTiming(0, { duration: DURATION });
      const timer = setTimeout(() => setOpen(false), DURATION);
      return () => clearTimeout(timer);
   }, [visible, progress]);

   const backdropStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
   const sheetStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: interpolate(progress.value, [0, 1], [screenHeight, 0]) }],
   }));

   return (
      <Modal
         visible={open}
         transparent
         statusBarTranslucent
         navigationBarTranslucent
         animationType="none"
         onShow={onShow}
         onRequestClose={onClose}
      >
         <View className="flex-1" onLayout={(e) => setScreenHeight(e.nativeEvent.layout.height)}>
            <Animated.View className="absolute inset-0 bg-black/40" style={backdropStyle} />

            <KeyboardAvoidingView behavior="padding" className="flex-1 justify-end">
               {/* Tapping the backdrop above the sheet closes it */}
               <Pressable className="flex-1" onPress={onClose} accessibilityLabel="Close" />

               <Animated.View
                  className="rounded-t-[32px] bg-white px-6 pb-10 pt-3"
                  style={[top !== undefined && { height: screenHeight - top }, sheetStyle]}
               >
                  {/* Continues the white below the sheet, so the space behind the keyboard isn't the dark backdrop */}
                  <View className="absolute inset-x-0 top-full h-screen bg-white" />

                  <View className="h-1.5 w-12 self-center rounded-full bg-neutral-300" />

                  <Pressable
                     onPress={onClose}
                     accessibilityRole="button"
                     accessibilityLabel="Close"
                     hitSlop={8}
                     className="mt-2 h-10 w-10 items-center justify-center self-end rounded-full bg-neutral-100 active:opacity-60"
                  >
                     <Ionicons name="close" size={20} color="#6E6468" />
                  </Pressable>

                  {children}
               </Animated.View>
            </KeyboardAvoidingView>
         </View>
      </Modal>
   );
}
