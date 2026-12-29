package com.mucdem.reader.ui

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.mucdem.reader.databinding.ItemStoryBinding
import com.mucdem.reader.model.ReadingProgress
import com.mucdem.reader.model.Story

class StoryAdapter(
    private val onOpen: (Story) -> Unit,
    private val onToggleFavorite: (Story) -> Unit,
    private val onDelete: (Story) -> Unit
) : RecyclerView.Adapter<StoryAdapter.StoryViewHolder>() {

    private var stories: List<Story> = emptyList()
    private var progressMap: Map<String, ReadingProgress> = emptyMap()

    fun submitData(newStories: List<Story>, newProgressMap: Map<String, ReadingProgress>) {
        stories = newStories
        progressMap = newProgressMap
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): StoryViewHolder {
        val binding = ItemStoryBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return StoryViewHolder(binding)
    }

    override fun onBindViewHolder(holder: StoryViewHolder, position: Int) {
        val story = stories[position]
        holder.bind(story, progressMap[story.id])
    }

    override fun getItemCount(): Int = stories.size

    inner class StoryViewHolder(private val binding: ItemStoryBinding) :
        RecyclerView.ViewHolder(binding.root) {

        fun bind(story: Story, progress: ReadingProgress?) {
            binding.tvStoryTitle.text = story.title
            binding.tvStoryMeta.text = "${story.genre} · ${story.author} · ${story.chapterCount} chương"
            binding.tvStorySynopsis.text = story.synopsis

            if (progress != null && story.chapterCount > 0) {
                binding.tvStoryProgress.text =
                    "Đang đọc chương ${progress.chapterIndex + 1}/${story.chapterCount} · ${progress.scrollPercent}%"
            } else {
                binding.tvStoryProgress.text = "Đã lưu offline"
            }

            binding.btnFavorite.text = if (story.isFavorite) "Đã thích" else "Yêu thích"

            binding.root.setOnClickListener { onOpen(story) }
            binding.btnReadNow.setOnClickListener { onOpen(story) }
            binding.btnFavorite.setOnClickListener { onToggleFavorite(story) }
            binding.btnDelete.setOnClickListener { onDelete(story) }
        }
    }
}
