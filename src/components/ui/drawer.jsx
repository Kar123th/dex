"use client"

import { Drawer as ChakraDrawer, Portal } from "@chakra-ui/react"
import { CloseButton } from "@/components/ui/close-button"
import { forwardRef } from "react"

export const DrawerContent = forwardRef(
  function DrawerContent(props, ref) {
    const { children, portalled = true, portalRef, ...rest } = props
    return (
      <Portal disabled={!portalled} container={portalRef}>
        <ChakraDrawer.Positioner>
          <ChakraDrawer.Content ref={ref} {...rest} asChild={false}>
            {children}
          </ChakraDrawer.Content>
        </ChakraDrawer.Positioner>
      </Portal>
    )
  },
)

export const DrawerCloseTrigger = forwardRef(
  function DrawerCloseTrigger(props, ref) {
    return (
      <ChakraDrawer.CloseTrigger
        position="absolute"
        top="2"
        insetEnd="2"
        {...props}
        asChild
      >
        <CloseButton size="sm" ref={ref} />
      </ChakraDrawer.CloseTrigger>
    )
  },
)

export const DrawerBackdrop = forwardRef(
  function DrawerBackdrop(props, ref) {
    return (
      <ChakraDrawer.Backdrop
        ref={ref}
        {...props}
      />
    )
  },
)

export const DrawerTrigger = ChakraDrawer.Trigger
export const DrawerRoot = ChakraDrawer.Root
export const DrawerFooter = ChakraDrawer.Footer
export const DrawerHeader = ChakraDrawer.Header
export const DrawerBody = ChakraDrawer.Body
export const DrawerTitle = ChakraDrawer.Title
export const DrawerDescription = ChakraDrawer.Description
export const DrawerActionTrigger = ChakraDrawer.ActionTrigger
