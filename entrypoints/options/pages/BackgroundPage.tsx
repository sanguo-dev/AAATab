import BackgroundSettingCard from '../components/BackgroundSettingCard';

export default function BackgroundPage() {
    return (
        <div class="flex flex-col gap-5">
            <BackgroundSettingCard
                field="background"
                titleKey="options.background.cardTitle"
            />
            <BackgroundSettingCard
                field="optionsBackground"
                titleKey="options.background.optionsCardTitle"
            />
        </div>
    );
}
