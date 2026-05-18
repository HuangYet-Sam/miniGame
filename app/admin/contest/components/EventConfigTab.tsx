'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Calendar, MapPin, Clock, FileText, AlertTriangle, Info } from 'lucide-react';
import { EventInfo, Judge } from './types';
import TimelineSection from './TimelineSection';
import JudgesSection from './JudgesSection';

interface EventConfigTabProps {
  eventInfo: EventInfo;
  setEventInfo: React.Dispatch<React.SetStateAction<EventInfo>>;
  judges: Judge[];
  addJudge: () => void;
  removeJudge: (index: number) => void;
  updateJudge: (index: number, field: keyof Judge, value: any) => void;
  addTimelineItem: () => void;
  removeTimelineItem: (index: number) => void;
  updateTimelineItem: (index: number, field: string, value: any) => void;
}

export default function EventConfigTab({
  eventInfo,
  setEventInfo,
  judges,
  addJudge,
  removeJudge,
  updateJudge,
  addTimelineItem,
  removeTimelineItem,
  updateTimelineItem,
}: EventConfigTabProps) {
  return (
    <>
      {/* 基本信息配置 */}
      <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 shadow-lg overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-emerald-100 to-teal-100 border-b border-emerald-200">
          <div className="flex items-center">
            <div className="p-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg mr-3 shadow-lg">
              <Calendar className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                📅 活动基本信息
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
                配置CompactInfoSection模块的基本活动信息
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="eventDate" className="text-sm font-medium text-foreground flex items-center">
                <Calendar className="h-4 w-4 mr-1 text-emerald-500" />
                活动时间
              </Label>
              <Input
                id="eventDate"
                value={eventInfo.date}
                onChange={(e) => setEventInfo({ ...eventInfo, date: e.target.value })}
                placeholder="输入活动时间"
                className="border-emerald-200 focus:border-emerald-500 focus:ring-emerald-500 bg-card shadow-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="eventLocation" className="text-sm font-medium text-foreground flex items-center">
                <MapPin className="h-4 w-4 mr-1 text-teal-500" />
                活动地点
              </Label>
              <Input
                id="eventLocation"
                value={eventInfo.location}
                onChange={(e) => setEventInfo({ ...eventInfo, location: e.target.value })}
                placeholder="输入活动地点"
                className="border-emerald-200 focus:border-emerald-500 focus:ring-emerald-500 bg-card shadow-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="countdownTarget" className="text-sm font-medium text-foreground flex items-center">
                <Clock className="h-4 w-4 mr-1 text-orange-500" />
                倒计时目标时间
              </Label>
              <div className="space-y-1">
                <Input
                  id="countdownTarget"
                  type="datetime-local"
                  value={eventInfo.countdownTarget ? eventInfo.countdownTarget.slice(0, 16) : ''}
                  onChange={(e) => setEventInfo({ ...eventInfo, countdownTarget: e.target.value ? e.target.value + ':00' : '' })}
                  className="border-emerald-200 focus:border-emerald-500 focus:ring-emerald-500 bg-card shadow-sm"
                />
                <p className="text-xs text-muted-foreground italic">
                  <Info className="h-3 w-3 inline mr-1" />
                  设置倒计时目标时间后，首页将显示倒计时卡片。留空或设置已过期时间将隐藏倒计时卡片。
                </p>
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="eventDescription" className="text-sm font-medium text-foreground flex items-center">
                <FileText className="h-4 w-4 mr-1 text-blue-500" />
                活动描述
              </Label>
              <Textarea
                id="eventDescription"
                value={eventInfo.description}
                onChange={(e) => setEventInfo({ ...eventInfo, description: e.target.value })}
                placeholder="输入活动描述"
                rows={4}
                className="border-emerald-200 focus:border-emerald-500 focus:ring-emerald-500 bg-card shadow-sm resize-none"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="importantNotice" className="text-sm font-medium text-foreground flex items-center">
                <AlertTriangle className="h-4 w-4 mr-1 text-orange-500" />
                重要提醒
              </Label>
              <Input
                id="importantNotice"
                value={eventInfo.importantNotice || ''}
                onChange={(e) => setEventInfo({ ...eventInfo, importantNotice: e.target.value })}
                placeholder="如：请密切关注各阶段时间节点，及时参与相关活动"
                className="border-emerald-200 focus:border-emerald-500 focus:ring-emerald-500 bg-card shadow-sm"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 游戏故事线配置 */}
      <TimelineSection
        eventInfo={eventInfo}
        setEventInfo={setEventInfo}
        addTimelineItem={addTimelineItem}
        removeTimelineItem={removeTimelineItem}
        updateTimelineItem={updateTimelineItem}
      />

      {/* 评委配置 */}
      <JudgesSection
        judges={judges}
        addJudge={addJudge}
        removeJudge={removeJudge}
        updateJudge={updateJudge}
      />
    </>
  );
}
