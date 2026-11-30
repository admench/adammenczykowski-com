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
    title="Letters"
    description="Every two weeks I share one piece of writing on creativity, music, technology and business."
    :ui="{ container: 'pt-0! gap-6 sm:gap-6', title: 'text-xl sm:text-2xl' }"
  >
    <form
      class="mx-auto w-full max-w-sm space-y-3"
      @submit.prevent="subscribe"
    >
      <UFormField label="Email address">
        <div class="flex gap-2">
          <UInput
            v-model="email"
            type="email"
            autocomplete="email"
            maxlength="254"
            required
            placeholder="your email address"
            class="min-w-0 flex-1"
          />
          <UButton
            type="submit"
            label="Subscribe"
            :loading="pending"
            class="shrink-0"
          />
        </div>
        <small>Free. Unsubscribe at any time.</small>
      </UFormField>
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
