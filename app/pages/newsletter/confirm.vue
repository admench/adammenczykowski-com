<script setup lang="ts">
useSeoMeta({ title: 'Confirm your subscription', robots: 'noindex, nofollow' })

const token = ref('')
const pending = ref(false)
const confirmed = ref(false)
const message = ref('')

onMounted(() => {
  token.value = window.location.hash.slice(1)
  if (!token.value) message.value = 'This confirmation link is missing. Request a new link on the blog.'
})

async function confirm() {
  if (!token.value || pending.value) return
  pending.value = true
  message.value = ''

  try {
    await $fetch('/api/newsletter/confirm', { method: 'POST', body: { token: token.value } })
    confirmed.value = true
    token.value = ''
    window.history.replaceState(window.history.state, '', window.location.pathname)
  } catch (error) {
    message.value = (error as { statusCode?: number }).statusCode === 400
      ? 'This link is invalid or has expired. Request a new link on the blog.'
      : 'Could not confirm your subscription. Please try again.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <UPage>
    <UPageSection title="Confirm your newsletter subscription">
      <div class="space-y-4 text-center">
        <p
          v-if="confirmed"
          role="status"
        >
          You’re subscribed. Thanks for signing up!
        </p>
        <template v-else>
          <p>Confirm to receive new blog posts by email.</p>
          <UButton
            label="Confirm subscription"
            :disabled="!token"
            :loading="pending"
            @click="confirm"
          />
        </template>
        <p
          role="status"
          class="text-error"
        >
          {{ message }}
        </p>
        <UButton
          to="/blog"
          variant="link"
          label="Back to the blog"
        />
      </div>
    </UPageSection>
  </UPage>
</template>
