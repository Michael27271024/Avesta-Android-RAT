Imports Avesta_Android_RAT.SN.Avesta.Stores

Public Class ZipFiles
    Private Sub BtnOK_Click(ByVal sender As Object, ByVal e As EventArgs) Handles BtnOK.Click
        MyBase.DialogResult = System.Windows.Forms.DialogResult.OK
    End Sub
    Private Sub Trans_Tick(ByVal sender As Object, ByVal e As EventArgs) Handles Trans.Tick
        If (MyBase.Opacity = 1) Then
            Me.Trans.Enabled = False
        Else
            MyBase.Opacity = MyBase.Opacity + 0.1
        End If
    End Sub

    Private Sub ZipFiles_Load(ByVal sender As Object, ByVal e As EventArgs) Handles Me.Load
        MyBase.Icon = Store.GetIcon("17.ico")
        Me.aFileName.HTBTB.ContextMenuStrip = ContextTextView.ContextMenuContextTextView
        Me.Trans.Interval = Store.transparency
        Me.Trans.Enabled = True
    End Sub
End Class