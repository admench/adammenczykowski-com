<script setup lang="ts">
const email = ref('')
const pending = ref(false)
const message = ref('')
const failed = ref(false)

async function subscribe() {
  if (pending.value) return
  pending.value = true
  message.value = ''
  failed.value = false

  try {
    await $fetch('/api/newsletter/subscribe', { method: 'POST', body: { email: email.value } })
    message.value = 'Check your inbox for a link to confirm your subscription.'
    email.value = ''
  } catch {
    failed.value = true
    message.value = 'Could not send a confirmation email. Check your address and try again.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <UPageSection
    title="Get new posts by email"
    description="Subscribe to receive new blog posts from Adam Menczykowski. You can unsubscribe at any time."
    :ui="{ container: 'pt-0! gap-6 sm:gap-6', title: 'text-xl sm:text-2xl' }"
  >
    <form
      class="mx-auto w-full max-w-sm space-y-3"
      @submit.prevent="subscribe"
    >
      <UFormField label="Email address">
        <UInput
          v-model="email"
          type="email"
          autocomplete="email"
          maxlength="254"
          required
          class="w-full"
        />
      </UFormField>
      <UButton
        type="submit"
        label="Subscribe"
        :loading="pending"
      />
      <p
        role="status"
        class="text-sm"
        :class="failed ? 'text-error' : 'text-muted'"
      >
        {{ message }}
      </p>
    </form>
  </UPageSection>
</template>
